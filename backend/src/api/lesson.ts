import { Request, Response } from "express-serve-static-core"
import { LessonModel } from "../model/LessonModel.js"
import { UserModel } from "../model/UserModel.js"
import { Chapter, Lesson, User } from "../entity.js"
import config from "../config.js"
import log4js from "log4js"
import { getUserIdByToken } from "./user.js"
import { ProblemModel } from "../model/ProblemModel.js"
import { HomeworkModel } from "../model/HomeworkModel.js"
import { SubmitRecordModel } from "../model/SubmitRecordModel.js"
import { ChapterModel } from "../model/ChapterModel.js"

const logger = log4js.getLogger("lesson")
logger.level = config.logLevel


export function newLesson(req: Request, res: Response) {
    const { name, description, token, cover } = req.body
    const ownerId = getUserIdByToken(token)
    let _cover = cover ? cover : config.coverDefault
    if (ownerId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }
    const lesson: Lesson = {
        id: null,
        name: name,
        description: description,
        chapter: [],
        homework: [],
        notification: [],
        student: [],
        ownerId: ownerId,
        cover: _cover
    }

    new LessonModel(lesson).save().then(() => {
        res.status(200).send({ "success": true })
    }).catch((e) => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}

export function getTeacherMyLessonList(req: Request, res: Response) {
    const { token } = req.body
    const ownerId = getUserIdByToken(token)
    if (ownerId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }
    LessonModel.findByOwnerId(ownerId).then(async (lessons) => {
        const lessonList = await Promise.all(lessons.map(async (lesson) => {
            return {
                id: lesson.lesson.id,
                name: lesson.lesson.name,
                description: lesson.lesson.description,
                cover: lesson.lesson.cover,
                teacherName: await UserModel.findById(lesson.lesson.ownerId).then((user) => {
                    return user!.user.name
                })
            }
        }))
        res.status(200).send({
            "success": true, "lessons": lessonList
        })
    }).catch((e) => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })

}

export function getStudentMyLessonList(req: Request, res: Response) {
    const { token } = req.body
    const studentId = getUserIdByToken(token)
    if (studentId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }
    LessonModel.findByStudentId(studentId).then(async (lessons) => {
        const lessonList = await Promise.all(lessons.map(async (lesson) => {
            return {
                id: lesson.lesson.id,
                name: lesson.lesson.name,
                description: lesson.lesson.description,
                cover: lesson.lesson.cover,
                teacherName: await UserModel.findById(lesson.lesson.ownerId).then((user) => {

                    return user!.user.name
                })
            }
        }))

        res.status(200).send({
            "success": true, "lessons": lessonList
        })
    }).catch((e) => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}

export function getAllLessonList(req: Request, res: Response) {
    LessonModel.findAll().then(async (lessons) => {
        const lessonList = await Promise.all(lessons.map(async (lesson) => {
            return {
                id: lesson.lesson.id,
                name: lesson.lesson.name,
                description: lesson.lesson.description,
                cover: lesson.lesson.cover,
                teacherName: await UserModel.findById(lesson.lesson.ownerId).then((user) => {
                    return user!.user.name
                })
            }
        }))
        res.status(200).send({
            "success": true, "lessons": lessonList
        })
    }).catch((e) => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}


export function joinLesson(req: Request, res: Response) {
    const { token, id } = req.body
    const studentId = getUserIdByToken(token)
    if (studentId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }
    LessonModel.findById(id).then(async (lesson) => {
        if (lesson === null) {
            res.status(404).send({ "success": false, "message": "lesson not found" })
            return
        }
        if (lesson.lesson.student.includes(studentId)) {
            res.status(400).send({ "success": false, "message": "already joined" })
            return
        }
        LessonModel.addStudent(id, studentId).then(() => {
            res.status(200).send({ "success": true })
        }).catch((e) => {
            res.status(500).send({ "success": false, "message": "internal server error" })
            logger.error(e)
        })
    }).catch((e) => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}


export function getLessonContent(req: Request, res: Response) {
    const { id } = req.body
    LessonModel.findById(id).then(async (lesson) => {
        if (lesson === null) {
            res.status(404).send({ "success": false, "message": "lesson not found" })
            return
        }
        const chapters = await Promise.all(lesson.lesson.chapter.map(async (chapter) => {
            const chapterModel: Chapter = {
                id: chapter.id,
                name: chapter.name,
                content: chapter.content,
                lessonId: chapter.lessonId
            }
            return chapterModel
        }))
        const lessonModel = {
            id: lesson.lesson.id,
            name: lesson.lesson.name,
            description: lesson.lesson.description,
            chapters: chapters,
            cover: lesson.lesson.cover,
            teacherName: await UserModel.findById(lesson.lesson.ownerId).then((user) => {
                return user!.user.name
            })
        }
        res.status(200).send({
            "success": true, "lesson": lessonModel
        })
    }).catch((e) => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })

}

export async function addChapter(req: Request, res: Response) {
    const { token, id } = req.body
    const ownerId = getUserIdByToken(token)
    if (ownerId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }
    const chapter: Chapter = {
        id: null,
        name: "新建章节",
        content: "",
        lessonId: id
    }
    const lesson = (await LessonModel.findById(id))!

    lesson.lesson.chapter.push(chapter)
    lesson.save().then(() => {
        res.status(200).send({ "success": true })
    }).catch((e) => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}


export async function deleteChapter(req: Request, res: Response) {
    const { token, id } = req.body
    const ownerId = getUserIdByToken(token)
    if (ownerId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }
    ChapterModel.deleteById(id).then(() => {
        res.status(200).send({ "success": true })
    }).catch((e) => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}

export async function updateChapter(req: Request, res: Response) {
    const { token, id } = req.body
    const ownerId = getUserIdByToken(token)
    if (ownerId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }
    ChapterModel.findById(id).then(async (chapter) => {
        if (chapter === null) {
            res.status(404).send({ "success": false, "message": "chapter not found" })
            return
        }
        const { name, content } = req.body
        chapter.chapter.name = name
        chapter.chapter.content = content
        chapter.save().then(() => {
            res.status(200).send({ "success": true })
        }).catch((e) => {
            res.status(500).send({ "success": false, "message": "internal server error" })
            logger.error(e)
        })
    }).catch((e) => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}