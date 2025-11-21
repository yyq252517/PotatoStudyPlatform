import { Notify } from "../entity.js"
import {PrismaClient } from "@prisma/client"

let prisma = new PrismaClient()

export class NotifyModel {
    notify: Notify

    constructor(notify: Notify) {
        this.notify = notify
    }

    static async findByLessonId(lessonId: number): Promise<NotifyModel[]> {
        let notifications = await prisma.notification.findMany({
            where: {
                domainId: lessonId
            }
        })

        let result: NotifyModel[] = notifications
            .map(notification => new NotifyModel({...notification, content: JSON.parse(notification.content)}))

        return result
    }

    static async findAll(): Promise<NotifyModel[]> {
        let notifications = await prisma.notification.findMany()

        let result: NotifyModel[] = notifications
            .map(notification => new NotifyModel({...notification, content: JSON.parse(notification.content)}))

        return result
    }

    static async findById(id: number): Promise<NotifyModel | null> {
        let notification = await prisma.notification.findUnique({
            where: {
                id: id
            }
        })

        if (notification === null) {
            return null
        }

        return new NotifyModel({...notification, content: JSON.parse(notification.content)})
    }

    static async findByAuthorId(authorId: number): Promise<NotifyModel[]> {
        let notifications = await prisma.notification.findMany({
            where: {
                authorId: authorId
            }
        })

        let result: NotifyModel[] = notifications
            .map(notification => new NotifyModel({...notification, content: JSON.parse(notification.content)}))

        return result
    }

    static async deleteById(id: number): Promise<void> {
        await prisma.notification.delete({
            where: {
                id: id
            }
        })
    }

    static async deleteByDomainId(domainId: number): Promise<void> {
        await prisma.notification.deleteMany({
            where: {
                domainId: domainId
            }
        })
    }

    static async deleteByAuthorId(authorId: number): Promise<void> {
        await prisma.notification.deleteMany({
            where: {
                authorId: authorId
            }
        })
    }

    async save(): Promise<void> {
        let result = null

        if (this.notify.id !== null) {
            result = await prisma.notification.findFirst({
                where: {
                    id: this.notify.id!
                }
            })
        }

        if (result === null) {
            let notification = await prisma.notification.create({
                data: {
                    content: JSON.stringify(this.notify.content),
                    authorId: this.notify.authorId,
                    domainId: this.notify.domainId
                }
            })

            this.notify.id = notification.id

            return
        }

        await prisma.notification.update({
            where: {
                id: this.notify.id!
            },
            data: {
                content: JSON.stringify(this.notify.content),
                authorId: this.notify.authorId,
                domainId: this.notify.domainId
            }
        })
    }
}
