import { Homework } from "../entity.js"
import { SubmitRecordModel } from "./SubmitRecordModel.js"
import { ProblemModel } from "./ProblemModel.js"
import { PrismaClient } from "@prisma/client"

let prisma = new PrismaClient()

export class HomeworkModel {
    homework: Homework

    constructor(homework: Homework) {
        this.homework = homework
    }

    static async findByLessonId(lessonId: number): Promise<HomeworkModel[]> {

        let homeworkInfos = await prisma.homework.findMany({
            where: {
                lessonId: lessonId
            }
        })

        let result: HomeworkModel[] = []

        for (let homeworkInfo of homeworkInfos) {
            let problems = (await ProblemModel.findByHomeworkId(homeworkInfo.id)).map(problemModel => problemModel.problem)
            let results = (await SubmitRecordModel.findByHomeworkId(homeworkInfo.id)).map(submitRecordModel => submitRecordModel.submitRecord)

            let homework = {
                id: homeworkInfo.id,
                lessonId: homeworkInfo.lessonId,
                content: (homeworkInfo.content? JSON.parse(homeworkInfo.content) : null),
                problem: problems,
                result: results,
                time: homeworkInfo.time,
            }

            result.push(new HomeworkModel(homework))
        }

        return result
    }

    static async findById(id: number): Promise<HomeworkModel | null> {
        let homeworkInfo = await prisma.homework.findUnique({
            where: {
                id: id
            }
        })

        if (homeworkInfo === null) {
            return null
        }

        let problems = (await ProblemModel.findByHomeworkId(id)).map(problemModel => problemModel.problem)
        let results = (await SubmitRecordModel.findByHomeworkId(id)).map(submitRecordModel => submitRecordModel.submitRecord)

        let homework = {
            id: homeworkInfo.id,
            lessonId: homeworkInfo.lessonId,
            content: (homeworkInfo.content? JSON.parse(homeworkInfo.content) : null),
            problem: problems,
            result: results,
            time: homeworkInfo.time
        }

        return new HomeworkModel(homework)
    }

    static async findByUserId(userId: number): Promise<HomeworkModel[]> {
        let userLessons = (await prisma.student.findMany({
            where: {
                studentId: userId
            }
        })).map(student => student.lessonId)

        let allHomeworkInfos: { id: number; content: string | null; lessonId: number; }[] = []

        for (let lessonId of userLessons) {
            let homeworkInfos = await prisma.homework.findMany({
                where: {
                    lessonId: lessonId
                }
            })

            allHomeworkInfos.push(...homeworkInfos)
        }

        let result: HomeworkModel[] = []

        for (let homeworkInfo of allHomeworkInfos) {
            let problems = (await ProblemModel.findByHomeworkId(homeworkInfo.id)).map(problemModel => problemModel.problem)
            let results = (await SubmitRecordModel.findByHomeworkId(homeworkInfo.id)).map(submitRecordModel => submitRecordModel.submitRecord)

            let homework = {
                id: homeworkInfo.id,
                lessonId: homeworkInfo.lessonId,
                content: (homeworkInfo.content? JSON.parse(homeworkInfo.content) : null),
                problem: problems,
                result: results,
            }
        }

        return result
    }

    static async deleteById(id: number): Promise<void> {
        await ProblemModel.deleteByHomeworkId(id)
        await SubmitRecordModel.deleteByHomeworkId(id)

        await prisma.homework.delete({
            where: {
                id: id
            }
        })
    }

    static async deleteByLessonId(lessonId: number): Promise<void> {
        let homeworkIds = (await HomeworkModel.findByLessonId(lessonId)).map(homeworkModel => homeworkModel.homework.id!)

        for (let homeworkId of homeworkIds) {
            await HomeworkModel.deleteById(homeworkId)
        }
    }

    async save(): Promise<void> {
        // console.log("saving homework", this.homework)
        let result = null


        if (this.homework.id !== null) {
            result = await prisma.homework.findFirst({
                where: {
                    id: this.homework.id!
                }
            })
        }

        if (result === null) {
            let homework = await prisma.homework.create({
                data: {
                    content: JSON.stringify(this.homework.content),
                    lessonId: this.homework.lessonId,
                }
            })

            this.homework.id = homework.id
        } else {

            await prisma.homework.update({
                where: {
                    id: this.homework.id!
                },
                data: {
                    content: JSON.stringify(this.homework.content),
                    lessonId: this.homework.lessonId,
                }
            })
        }

        for (let problem of this.homework.problem) {
            await new ProblemModel(problem).save()
        }

        for (let result of this.homework.result) {
            await new SubmitRecordModel(result).save()
        }
    }
}
