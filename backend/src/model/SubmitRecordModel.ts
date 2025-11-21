import { SubmitRecord } from "../entity.js"
import {PrismaClient } from "@prisma/client"

let prisma = new PrismaClient()


export class SubmitRecordModel {
    submitRecord: SubmitRecord

    constructor(submitRecord: SubmitRecord) {
        this.submitRecord = submitRecord
    }

    static async findByHomeworkId(homeworkId: number): Promise<SubmitRecordModel[]> {
        let submitRecords = await prisma.submitRecord.findMany({
            where: {
                homeworkId: homeworkId
            }
        })

        let result: SubmitRecordModel[] = []

        for (let submitRecord of submitRecords) {
            let content = JSON.parse(submitRecord.content)

            result.push(new SubmitRecordModel({ ...submitRecord, content }))
        }

        return result
    }

    static async findById(id: number): Promise<SubmitRecordModel | null> {
        let submitRecord = await prisma.submitRecord.findUnique({
            where: {
                id: id
            }
        })

        if (submitRecord === null) {
            return null
        }

        return new SubmitRecordModel(submitRecord)
    }

    static async findByUserId(userId: number): Promise<SubmitRecordModel[]> {
        let submitRecords = await prisma.submitRecord.findMany({
            where: {
                userId: userId
            }
        })

        let result: SubmitRecordModel[] = []

        for (let submitRecord of submitRecords) {
            let content = JSON.parse(submitRecord.content)

            result.push(new SubmitRecordModel({ ...submitRecord, content }))
        }

        return result
    }

    static async hasSubmited(userId: number, homeworkId: number): Promise<boolean> {
        let submitRecord = await prisma.submitRecord.findFirst({
            where: {
                userId: userId,
                homeworkId: homeworkId
            }
        })

        return submitRecord !== null
    }

    static async deleteById(id: number): Promise<void> {
        await prisma.submitRecord.delete({
            where: {
                id: id
            }
        })
    }

    static async deleteByHomeworkId(homeworkId: number): Promise<void> {
        await prisma.submitRecord.deleteMany({
            where: {
                homeworkId: homeworkId
            }
        })
    }

    async save(): Promise<void> {
        let result = null

        if (this.submitRecord.id !== null) {
            result = await prisma.submitRecord.findFirst({
                where: {
                id: this.submitRecord.id!
                }
            })
        }

        if (result === null) {
            // console.log("Create submit record")
            let submitRecord = await prisma.submitRecord.create({
                data: {
                    content: JSON.stringify(this.submitRecord.content),
                    homeworkId: this.submitRecord.homeworkId,
                    userId: this.submitRecord.userId
                }
            })

            this.submitRecord.id = submitRecord.id

            return
        }

        await prisma.submitRecord.update({
            where: {
                id: this.submitRecord.id!
            },
            data: {
                content: JSON.stringify(this.submitRecord.content),
                homeworkId: this.submitRecord.homeworkId,
                userId: this.submitRecord.userId
            }
        })
    }
}
