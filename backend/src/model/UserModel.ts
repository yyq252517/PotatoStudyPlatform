import { hash } from "crypto"
import { User, UserType } from "../entity.js"
import { MessageModel } from "./MessageModel.js"
import { NotifyModel } from "./NotifyModel.js"
import { LessonModel } from "./LessonModel.js"
import {PrismaClient } from "@prisma/client"

let prisma = new PrismaClient()

export class UserModel {
    user: User

    constructor(user: User) {
        this.user = user
    }

    setPassword(password: string): void {
        this.user.hashedPassword = hash("sha256", password)
    }

    static async findById(id: number): Promise<UserModel | null> {
        let user = await prisma.user.findUnique({
            where: {
                id: id
            }
        })

        if (user === null) {
            return null
        }

        let type: UserType = user.type as UserType

        let lessons = (await prisma.student.findMany({
            where: {
                studentId: id
            }
        })).map(lesson => lesson.lessonId)

        return new UserModel({ ...user, type, lesson: lessons })
    }

    static async findByName(name: string): Promise<UserModel | null> {
        let user = await prisma.user.findUnique({
            where: {
                name: name
            }
        })

        if (user === null) {
            return null
        }

        let type: UserType = user.type as UserType

        let lessons = (await prisma.student.findMany({
            where: {
                studentId: user.id
            }
        })).map(lesson => lesson.lessonId)

        return new UserModel({ ...user, type, lesson: lessons })
    }

    static async findNameById(id: number): Promise<string | null> {
        let user = await prisma.user.findUnique({
            where: {
                id: id
            },
            select: {
                name: true
            }
        })

        if (user === null) {
            return null
        }

        return user.name
    }

    static async findAll(): Promise<UserModel[]> {
        let users = await prisma.user.findMany()

        let result: UserModel[] = []

        for (let user of users) {
            let type: UserType = user.type as UserType

            let lessons = (await prisma.student.findMany({
                where: {
                    studentId: user.id
                }
            })).map(lesson => lesson.lessonId)

            result.push(new UserModel({ ...user, type, lesson: lessons }))
        }

        return result
    }

    async save(): Promise<void> {
        let result = null

        if (this.user.id !== null) {
            result = await prisma.user.findFirst({
                where: {
                    id: this.user.id
                }
            })
        }

        if (result === null) {
            let user = await prisma.user.create({
                data: {
                    hashedPassword: this.user.hashedPassword,
                    name: this.user.name,
                    type: this.user.type.toString()
                }
            })

            this.user.id = user.id

            return
        }

        await prisma.user.update({
            where: {
                id: this.user.id!
            },
            data: {
                hashedPassword: this.user.hashedPassword,
                name: this.user.name,
                type: this.user.type.toString()
            }
        })
    }

    async deleteById(id: number): Promise<void> {
        await LessonModel.deleteByOwnerId(id)
        await MessageModel.deleteByUserId(id)
        await NotifyModel.deleteByAuthorId(id)

        await prisma.student.deleteMany({
            where: {
                studentId: id
            }
        })

        await prisma.user.delete({
            where: {
                id: id
            }
        })

    }
}
