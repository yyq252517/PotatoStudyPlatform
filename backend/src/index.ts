import express from 'express'
import config from './config.js'
import log4js from "log4js"
import api from './api/index.js'
import cors from 'cors'
import multer from 'multer'
import path, { dirname } from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const logger = log4js.getLogger("index")
logger.level = config.logLevel

const app = express()

app.use(express.static("public"))
app.use(express.json())
app.use(cors())

const __dirname = dirname(dirname(fileURLToPath(import.meta.url)))


const uploadDir = path.join(__dirname, 'public', 'uploads')


const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir)
    },
    filename: function (req, file, cb) {
        cb(null, new Date().getTime() + '__' + file.originalname)
    }
})

const upload = multer({ storage: storage })

const apiV1 = express.Router()

// 测试用
apiV1.get("/ping", (req, res) => { api.utils.ping(req, res) })

// 用户类
apiV1.get("/users", (req, res) => { })
apiV1.post("/users", (req, res) => { api.user.newUser(req, res) })
apiV1.get("/users/:id", (req, res) => { })
apiV1.delete("/users/:id", (req, res) => { })
apiV1.put("/users/:id", (req, res) => { })

apiV1.post("/users/login", (req, res) => { api.user.login(req, res) })
apiV1.post("/users/check-token", (req, res) => { api.user.checkToken(req, res) })
apiV1.post("/users/change-password", (req, res) => { api.user.changePassword(req, res) })
apiV1.post("/users/info", (req, res) => { api.user.getUserInfo(req, res) })

// 课程类
apiV1.get("/lessons", (req, res) => { })
apiV1.post("/lessons", (req, res) => { api.lesson.newLesson(req, res) })
apiV1.get("/lessons/:id", (req, res) => { })
apiV1.delete("/lessons/:id", (req, res) => { })
apiV1.put("/lessons/:id", (req, res) => { })

apiV1.post("/lessons/teacher-my-list", (req, res) => { api.lesson.getTeacherMyLessonList(req, res) })
apiV1.post("/lessons/student-my-list", (req, res) => { api.lesson.getStudentMyLessonList(req, res) })
apiV1.post("/lessons/all-list", (req, res) => { api.lesson.getAllLessonList(req, res) })
apiV1.post("/lessons/join", (req, res) => { api.lesson.joinLesson(req, res) })
apiV1.post("/lessons/content", (req, res) => { api.lesson.getLessonContent(req, res) })
apiV1.post("/lessons/add-chapter", (req, res) => { api.lesson.addChapter(req, res) })
apiV1.post("/lessons/delete-chapter", (req, res) => { api.lesson.deleteChapter(req, res) })
apiV1.post("/lessons/update-chapter", (req, res) => { api.lesson.updateChapter(req, res) })

// 作业类
apiV1.get("/homeworks", (req, res) => { })
apiV1.post("/homeworks", (req, res) => { })
apiV1.get("/homeworks/:id", (req, res) => { })
apiV1.delete("/homeworks/:id", (req, res) => { })
apiV1.put("/homeworks/:id", (req, res) => { })

// token -> {"homeworks": [...] (with lessonName, teacherName)}
apiV1.post("/homeworks/my-list", (req, res) => { api.homework.getMyHomeworkList(req, res) })
// token, content
apiV1.post("/homeworks/:id/submit", (req, res) => { api.homework.submitHomework(req, res) })
// token, lessonId, content, problems, homeworkId?
apiV1.post("/homeworks/publish", (req, res) => { api.homework.publishHomework(req, res) })
// token -> {"homeworks": [...]}
apiV1.post("/lessons/:id/homework", (req, res) => { api.homework.getLessonHomeworkList(req, res) })
// token -> {"submissions": [...]}
apiV1.post("/homeworks/:id/submissions", (req, res) => { api.homework.getHomeworkSubmissions(req, res) })
// token -> {"finished": boolean}
apiV1.post("/homeworks/:id/finish", (req, res) => { api.homework.getHomeworkFinished(req, res) })

// 通知类
// token -> {"notifications": [...]}
apiV1.post("/notifications", (req, res) => { api.notification.getNotificationList(req, res) })
// token, lessonId, content
apiV1.post("/notifications/send", (req, res) => { api.notification.sendNotification(req, res) })

// token -> {"messages": [...]}
apiV1.post("/messages/my-list", (req, res) => { api.message.getMyMessageList(req, res) })

// 其他业务类
apiV1.post("/upload", upload.single('file'), (req, res) => { api.upload.upload(req, res) })
apiV1.post("/send-message/:target/:id", (req, res) => { }) // /all/all /all/student /all/teacher /id/potato

// 智能方法
apiV1.post("/homework/generate-analysis", (req, res) => { api.intelligent.getProblemAnalysis(req, res) })

app.use("/api/v1", apiV1)

app.listen(config.port, () => {
    logger.info(`PSP api server started on port ${config.port}.`)
})