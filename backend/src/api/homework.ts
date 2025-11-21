import { Request, Response } from "express-serve-static-core"
import { getUserIdByToken } from "./user.js"
import { HomeworkModel } from "../model/HomeworkModel.js"

import config from "../config.js"
import log4js from "log4js"
import { LessonModel } from "../model/LessonModel.js"
import { Homework, Problem, SubmitRecord, UserType } from "../entity.js"
import { SubmitRecordModel } from "../model/SubmitRecordModel.js"
import { UserModel } from "../model/UserModel.js"
import { ProblemModel } from "../model/ProblemModel.js"
import { time } from "node:console"

const logger = log4js.getLogger("homework")
logger.level = config.logLevel

export async function getMyHomeworkList(req: Request, res: Response) {
    const { token } = req.body
    const userId = getUserIdByToken(token)
    
    if (userId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }
    
    const userModel = await UserModel.findById(userId)

    if (userModel === null) {
        res.status(404).send({ "success": false, "message": "user not found" })
        return
    }

    const user = userModel.user
    
    if (user.type == UserType.STUDENT) {
        LessonModel.findByStudentId(userId).then(async lessons => {
            let homeworkList: any[] = []

            let awaitList = lessons.map(async lesson => {
                let tempList: any[] = lesson.lesson.homework.map(async homework => {
                    let lessonName = lesson.lesson.name
                    let teacherName = await UserModel.findNameById(lesson.lesson.ownerId)
                    let time = homework.time.getTime()
                    return {...homework, lessonName, teacherName, time }
                })

                homeworkList = homeworkList.concat(await Promise.all(tempList))
            })

            await Promise.all(awaitList)

            res.status(200).send({ "success": true, "homeworkList": homeworkList })
        }).catch(e => {
            res.status(500).send({ "success": false, "message": "internal server error" })
            logger.error(e)
        })
    } else if (user.type == UserType.TEACHER) {
        LessonModel.findByOwnerId(userId).then(async lessons => {
            let homeworkList: any[] = []

            let awaitList = lessons.map(async lesson => {
                let tempList = lesson.lesson.homework.map(async homework => {
                    let lessonName = lesson.lesson.name
                    let teacherName = await UserModel.findNameById(lesson.lesson.ownerId)
                    let time = homework.time.getTime()
                    return {...homework, lessonName, teacherName, time }
                })

                homeworkList = homeworkList.concat(await Promise.all(tempList))
            })

            await Promise.all(awaitList)

            res.status(200).send({ "success": true, "homeworkList": homeworkList })
        }).catch(e => {
            res.status(500).send({ "success": false, "message": "internal server error" })
            logger.error(e)
        })
    }
}

export async function publishHomework(req: Request, res: Response) {
    let {token, lessonId, content, problems, homeworkId} = req.body

    // logger.trace('problems: ', problems)

    if (homeworkId === undefined) {
        homeworkId = null
    }

    if (content === undefined && problems === undefined) {
        res.status(400).send({ "success": false, "message": "invalid request body" })
        return
    }

    if (problems.length === 0) {
        res.status(400).send({ "success": false, "message": "empty problem list" })
        return
    }

    const teacherId = getUserIdByToken(token)
    if (teacherId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }

    let userModel = await UserModel.findById(teacherId)

    if (userModel === null) {
        res.status(404).send({ "success": false, "message": "user not found" })
        return
    }

    let user = userModel.user

    LessonModel.findById(lessonId).then(async lessonModel => {
        
        if (lessonModel === null) {
            res.status(404).send({ "success": false, "message": "lesson not found" })
            return
        }

        let lesson = lessonModel.lesson        

        if (lesson.ownerId !== teacherId && user.type !== UserType.ADMINISTRATOR) {
            res.status(403).send({ "success": false, "message": "permission denied" })
            return
        }

        if (homeworkId !== null) {
            await ProblemModel.deleteByHomeworkId(homeworkId)
        }

        let homework = {
            id: homeworkId,
            content: content,
            lessonId: lessonId,
            problem: [] as Problem[],
            result: [] as SubmitRecord[],
            time: new Date()
        }

        await new HomeworkModel(homework).save()

        for (let problem of problems) {
            homework.problem.push({
                id: null,
                type: problem.type,
                option: problem.options,
                homeworkId: homework.id!,
                analysis: problem.analysis,
                question: problem.question,
            })
        }

        await new HomeworkModel(homework).save()

        res.status(200).send({ "success": true, "message": "homework published" })

    }).catch(e => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}

export function submitHomework(req: Request, res: Response) {
    const { token, content } = req.body

    if (content === undefined) {
        res.status(400).send({ "success": false, "message": "invalid request body" })
        return
    }

    const studentId = getUserIdByToken(token)
    if (studentId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }

    const homeworkId = parseInt(req.params.id)

    let homework = HomeworkModel.findById(homeworkId).then( async homeworkModel => {
        if (homeworkModel === null) {
            res.status(404).send({ "success": false, "message": "homework not found" })
            return
        }

        let homework = homeworkModel.homework

        let lessonId = homework.lessonId

        if (!LessonModel.hasStudent(lessonId, studentId)) {
            res.status(403).send({ "success": false, "message": "permission denied" })
            return
        }

        let submitRecord = {
            id: null,
            content: content,
            homeworkId: homeworkId,
            userId: studentId
        }

        await new SubmitRecordModel(submitRecord).save()

        res.status(200).send({ "success": true, "message": "homework submitted" })

    }).catch(e => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}

export async function getLessonHomeworkList(req: Request, res: Response) {
    const { token } = req.body
    const lessonId = parseInt(req.params.id)

    const userId = getUserIdByToken(token)

    if (userId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }

    const userModel = await UserModel.findById(userId)

    if (userModel === null) {
        res.status(404).send({ "success": false, "message": "user not found" })
        return
    }

    const user = userModel.user

    LessonModel.findById(lessonId).then(async lessonModel => {
        if (lessonModel === null) {
            res.status(404).send({ "success": false, "message": "lesson not found" })
            return
        }

        const lesson = lessonModel.lesson

        if (lesson.ownerId !== userId && !LessonModel.hasStudent(lessonId, userId) && user.type !== UserType.ADMINISTRATOR) {
            res.status(403).send({ "success": false, "message": "permission denied" })
            return
        }

        const homeworkList = await HomeworkModel.findByLessonId(lessonId)

        let result: Homework[] = []

        homeworkList.forEach(homeworkModel => {
            result.push(homeworkModel.homework)
        })

        res.status(200).send({ "success": true, "homeworkList": result })
    }).catch(e => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}

export async function getHomeworkSubmissions(req: Request, res: Response) {
    const { token } = req.body
    const homeworkId = parseInt(req.params.id)

    const userId = getUserIdByToken(token)

    if (userId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }

    const userModel = await UserModel.findById(userId)

    if (userModel === null) {
        res.status(404).send({ "success": false, "message": "user not found" })
        return
    }

    const user = userModel.user

    const homework = await HomeworkModel.findById(homeworkId)

    if (homework === null) {
        res.status(404).send({ "success": false, "message": "homework not found" })
        return
    }

    const lessonId = homework.homework.lessonId

    const lessonModel = await LessonModel.findById(lessonId)

    if (lessonModel === null) {
        res.status(404).send({ "success": false, "message": "lesson not found" })
        return
    }

    const lesson = lessonModel.lesson

    if (lesson.ownerId !== userId && lesson.student.findIndex(studentId => studentId === userId) === -1 && user.type !== UserType.ADMINISTRATOR) {
        res.status(403).send({ "success": false, "message": "permission denied" })
        return
    }

    const submitRecordList = await SubmitRecordModel.findByHomeworkId(homeworkId)

    let result: SubmitRecord[] = []

    submitRecordList.forEach(submitRecordModel => {
        if (user.type == UserType.TEACHER || submitRecordModel.submitRecord.userId === userId){
            result.push(submitRecordModel.submitRecord)
        }
    })

    res.status(200).send({ "success": true, "submitRecordList": result })
}

export async function getHomeworkFinished(req: Request, res: Response) {
    const { token } = req.body
    const homeworkId = parseInt(req.params.id)

    const userId = getUserIdByToken(token)

    if (userId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }

    let result = await SubmitRecordModel.hasSubmited(userId, homeworkId)

    res.status(200).send({ "success": true, "hasSubmited": result })
}