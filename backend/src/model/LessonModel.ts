import { Lesson, Homework, Chapter } from "../entity.js"
import { NotifyModel } from "./NotifyModel.js"
import { SubmitRecordModel } from "./SubmitRecordModel.js"
import { ProblemModel } from "./ProblemModel.js"
import { HomeworkModel } from "./HomeworkModel.js"
import { ChapterModel } from "./ChapterModel.js"
import { PrismaClient } from "@prisma/client"

let prisma = new PrismaClient()

export class LessonModel {
    lesson: Lesson

    constructor(lesson: Lesson) {
        this.lesson = lesson
    }

    static async findById(id: number): Promise<LessonModel | null> {
        let lessonInfo = await prisma.lesson.findUnique({
            where: { id: id }
        })

        if (lessonInfo === null) {
            return null
        }

        let chapters: Chapter[] = (await ChapterModel.findByLessonId(lessonInfo.id!))
            .map(chapter => ({ ...chapter.chapter, content: chapter.chapter.content }))
        // console.log("find by id chapters", id, chapters)
        let homeworks: Homework[] = (await HomeworkModel.findByLessonId(lessonInfo.id!))
            .map(homework => ({ ...homework.homework}))
        let notifications = (await NotifyModel.findByLessonId(lessonInfo.id!))
            .map(notify => notify.notify)
        let students = (await prisma.student.findMany({
            where: {
                lessonId: lessonInfo.id!
            },
            select: {
                studentId: true
            }
        })).map(student => student.studentId)

        // Fetch problems and results for each homework
        for (let homework of homeworks) {
            homework.problem = (await ProblemModel.findByHomeworkId(homework.id!)).map(problemModel => problemModel.problem)
            homework.result = (await SubmitRecordModel.findByHomeworkId(homework.id!)).map(submitRecordModel => submitRecordModel.submitRecord)
        }

        let lesson = {
            id: lessonInfo.id,
            name: lessonInfo.name,
            description: lessonInfo.description,
            chapter: chapters,
            homework: homeworks,
            notification: notifications,
            ownerId: lessonInfo.ownerId,
            student: students,
            cover: lessonInfo.cover
        }

        return new LessonModel(lesson)
    }

    static async findAll(): Promise<LessonModel[]> {
        let lessons = await prisma.lesson.findMany({
            include: {
                student: true,
                chapter: true,
                homework: true,
                notification: true,
            }
        })

        let result: LessonModel[] = []

        for (let lessonInfo of lessons) {
            let chapters = lessonInfo.chapter.map(chapter => ({ ...chapter, content: JSON.parse(chapter.content) }))
            let homeworks: Homework[] = lessonInfo.homework.map(homework => ({ ...homework, problem: [], result: [] }))
            let notifications = lessonInfo.notification.map(notify => notify)
            let students = lessonInfo.student.map(student => student.studentId)

            // Fetch problems and results for each homework
            for (let homework of homeworks) {
                homework.problem = (await ProblemModel.findByHomeworkId(homework.id!)).map(problemModel => problemModel.problem)
                homework.result = (await SubmitRecordModel.findByHomeworkId(homework.id!)).map(submitRecordModel => submitRecordModel.submitRecord)
            }

            let lesson = {
                id: lessonInfo.id,
                name: lessonInfo.name,
                description: lessonInfo.description,
                chapter: chapters,
                homework: homeworks,
                notification: notifications,
                ownerId: lessonInfo.ownerId,
                student: students,
                cover: lessonInfo.cover
            }

            result.push(new LessonModel(lesson))
        }

        return result
    }

    static async findByOwnerId(ownerId: number): Promise<LessonModel[]> {
        let lessons = await prisma.lesson.findMany({
            where: { ownerId: ownerId },
            include: {
                student: true,
                chapter: true,
                homework: true,
                notification: true,
            }
        })

        // console.log("find lessons by ownerId", lessons)

        let result: LessonModel[] = []

        for (let lessonInfo of lessons) {
            let chapters = lessonInfo.chapter.map(chapter => ({ ...chapter, content: JSON.parse(chapter.content) }))
            let homeworks: Homework[] = lessonInfo.homework.map(homework => ({ ...homework, problem: [], result: [] }))
            let notifications = lessonInfo.notification.map(notify => notify)
            let students = lessonInfo.student.map(student => student.studentId)

            // Fetch problems and results for each homework
            for (let homework of homeworks) {
                homework.problem = (await ProblemModel.findByHomeworkId(homework.id!)).map(problemModel => problemModel.problem)
                homework.result = (await SubmitRecordModel.findByHomeworkId(homework.id!)).map(submitRecordModel => submitRecordModel.submitRecord)
            }

            let lesson = {
                id: lessonInfo.id,
                name: lessonInfo.name,
                description: lessonInfo.description,
                chapter: chapters,
                homework: homeworks,
                notification: notifications,
                ownerId: lessonInfo.ownerId,
                student: students,
                cover: lessonInfo.cover
            }

            result.push(new LessonModel(lesson))
        }

        return result
    }

    static async findNameById(id: number): Promise<string | null> {
        let lessonInfo = await prisma.lesson.findUnique({
            where: { id: id },
            select: {
                name: true
            }
        })

        if (lessonInfo === null)
            return null

        return lessonInfo.name
    }
    
    static async findOwnerIdById(id: number): Promise<number | null> {
        let lessonInfo = await prisma.lesson.findUnique({
            where: { id: id },
            select: {
                ownerId: true
            }
        })

        if (lessonInfo === null)
            return null

        return lessonInfo.ownerId
    }

    static async findByStudentId(studentId: number): Promise<LessonModel[]> {
        let lessons = (await prisma.student.findMany({
            where: {
                studentId: studentId
            }
        })).map(lesson => lesson.lessonId)

        let result: LessonModel[] = []

        for (let lessonId of lessons) {
            let lesson = await LessonModel.findById(lessonId)

            if (lesson !== null) {
                result.push(lesson)
            }
        }

        return result
    }

    static async addStudent(lessonId: number, studentId: number): Promise<void> {
        let students = await prisma.student.findMany({
            where: {
                lessonId: lessonId
            }
        })

        if (students.some(student => student.studentId === studentId)) {
            return
        }

        await prisma.student.create({
            data: {
                lessonId: lessonId,
                studentId: studentId
            }
        })
    }

    static async deleteStudent(lessonId: number, studentId: number): Promise<void> {
        let student = await prisma.student.findUnique({
            where: {
                studentId_lessonId: {
                    lessonId: lessonId,
                    studentId: studentId
                }
            }
        })

        if (student === null) {
            return
        }

        await prisma.student.delete({
            where: {
                studentId_lessonId: {
                    lessonId: lessonId,
                    studentId: studentId
                }
            }
        })
    }

    static async hasStudent(lessonId: number, studentId: number): Promise<boolean> {
        let student = await prisma.student.findUnique({
            where: {
                studentId_lessonId: {
                    lessonId: lessonId,
                    studentId: studentId
                }
            }
        })

        return student !== null
    }

    static async deleteById(id: number): Promise<void> {
        await ChapterModel.deleteByLessonId(id)
        await HomeworkModel.deleteByLessonId(id)
        await NotifyModel.deleteByDomainId(id)

        await prisma.student.deleteMany({
            where: {
                lessonId: id
            }
        })

        await prisma.lesson.delete({
            where: {
                id: id
            }
        })
    }

    static async deleteByOwnerId(ownerId: number): Promise<void> {
        let lessonIds = (await LessonModel.findByOwnerId(ownerId)).map(lessonModel => lessonModel.lesson.id)

        for (let lessonId of lessonIds) {
            await LessonModel.deleteById(lessonId!)
        }
    }

    async save(): Promise<void> {
        let result = null

        if (this.lesson.id !== null) {
            result = await prisma.lesson.findFirst({
                where: {
                    id: this.lesson.id
                }
            })
        }

        if (result === null) {
            let lesson = await prisma.lesson.create({
                data: {
                    description: this.lesson.description,
                    ownerId: this.lesson.ownerId,
                    name: this.lesson.name,
                    cover: this.lesson.cover
                }
            })

            this.lesson.id = lesson.id

            return
        }

        await prisma.lesson.update({
            where: {
                id: this.lesson.id!
            },
            data: {
                description: this.lesson.description,
                ownerId: this.lesson.ownerId,
                name: this.lesson.name,
                cover: this.lesson.cover
            }
        })

        for (let chapter of this.lesson.chapter) {
            // console.log("saving chapter", chapter)
            await new ChapterModel(chapter).save()
            // console.log("saved chapter", chapter)
        }

        for (let homework of this.lesson.homework) {
            await new HomeworkModel(homework).save()
        }

        for (let notification of this.lesson.notification) {
            await new NotifyModel(notification).save()
        }
    }
}
