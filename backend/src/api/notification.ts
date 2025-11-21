import { Request, Response } from "express-serve-static-core"
import { getUserIdByToken } from "./user.js"
import { NotifyModel } from "../model/NotifyModel.js"
import { UserModel } from "../model/UserModel.js"
import { Notify, UserType } from "../entity.js"
import { LessonModel } from "../model/LessonModel.js"



export async function getNotificationList(req: Request, res: Response) {
    const { token } = req.body
    
    const userId = getUserIdByToken(token)

    if (!userId) {
        res.status(401).send("Unauthorized")
        return
    }

    let userModel = await UserModel.findById(userId)

    if (!userModel) {
        res.status(404).send("User not found")
        return
    }

    let user = userModel.user

    let lessons: LessonModel[] = []

    if (user.type === UserType.TEACHER) {
        lessons = await LessonModel.findByOwnerId(userId)
    } else if (user.type === UserType.STUDENT) {
        lessons = await LessonModel.findByStudentId(userId)
    }

    let result: any[] = []

    for (let lesson of lessons) {
        let notifyModels = await NotifyModel.findByLessonId(lesson.lesson.id!)

        let notifyResult: any[] = notifyModels.map(async notifyModel => {
            let lessonName = lesson.lesson.name
            let teacherName = (await UserModel.findNameById(lesson.lesson.ownerId))
            let time = notifyModel.notify.time?.getTime()
            return ({...notifyModel.notify, lessonName, teacherName, time})
        })

        result = result.concat(await Promise.all(notifyResult))
    }

    res.status(200).send({"success": true, "notifications": result})
}

export async function sendNotification(req: Request, res: Response) {
    const { token, content,lessonId } = req.body

    const userId = getUserIdByToken(token)

    if (!userId) {
        res.status(401).send("Unauthorized")
        return
    }

    let userModel = await UserModel.findById(userId)

    if (!userModel) {
        res.status(404).send("User not found")
        return
    }

    let user = userModel.user

    let lessonModel = await LessonModel.findById(lessonId)

    if (!lessonModel) {
        res.status(404).send("Lesson not found")
        return
    }
    
    let lesson = lessonModel.lesson

    if (user.type === UserType.TEACHER && lesson.ownerId === userId || user.type === UserType.ADMINISTRATOR) {
        let notification: Notify = {
            id: null,
            content: content,
            time: new Date(),
            authorId: userId,
            domainId: lessonId,
        }

        await new NotifyModel(notification).save().then(() => {
            res.status(200).send({"success": true})
            return
        }).catch(e => {
            res.status(500).send({"success": false, "error": "internal server error"})
            return
        })

    } else {
        res.status(403).send("Forbidden")
        return
    }
}