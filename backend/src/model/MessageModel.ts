import { Message } from "../entity.js"
import { PrismaClient } from "@prisma/client"

let prisma = new PrismaClient()


export class MessageModel {
    message: Message

    constructor(message: Message) {
        this.message = message
    }

    static async findById(id: number): Promise<MessageModel | null> {
        let message = await prisma.message.findUnique({
            where: {
                id: id
            }
        })

        if (message === null) {
            return null
        }

        let content = JSON.parse(message.content)

        return new MessageModel({ ...message, content })
    }

    static async deleteById(id: number): Promise<void> {
        await prisma.message.delete({
            where: {
                id: id
            }
        })
    }

    async save(): Promise<void> {
        let result = null

        if (this.message.id !== null) {
            result = await prisma.message.findFirst({
                where: {
                    id: this.message.id!
                }
            })
        }

        if (result === null) {
            let message = await prisma.message.create({
                data: {
                    content: JSON.stringify(this.message.content),
                    fromUserId: this.message.fromUserId,
                    toUserId: this.message.toUserId,
                }
            })

            this.message.id = message.id

            return
        }

        await prisma.message.update({
            where: {
                id: this.message.id!
            },
            data: {
                content: JSON.stringify(this.message.content),
                fromUserId: this.message.fromUserId,
                toUserId: this.message.toUserId,
            }
        })
    }

    static async deleteByUserId(userId: number): Promise<void> {
        await prisma.message.deleteMany({
            where: {
                fromUserId: userId
            }
        })

        await prisma.message.deleteMany({
            where: {
                toUserId: userId
            }
        })
    }

    static async findByConversationBetween(fromUserId: number, toUserId: number): Promise<MessageModel[]> {
        let messages = await prisma.message.findMany({
            where: {
                fromUserId: fromUserId,
                toUserId: toUserId
            }
        })

        let result: MessageModel[] = []

        for (let message of messages) {
            let content = JSON.parse(message.content)

            result.push(new MessageModel({ ...message, content }))
        }

        return result
    }

    static async findByToUser(toUserId: number): Promise<MessageModel[]> {
        let messages = await prisma.message.findMany({
            where: {
                toUserId: toUserId
            }
        })

        let result: MessageModel[] = []

        for (let message of messages) {
            let content = JSON.parse(message.content)

            result.push(new MessageModel({ ...message, content }))
        }

        return result
    }

    static async findByFromUser(fromUserId: number): Promise<MessageModel[]> {
        let messages = await prisma.message.findMany({
            where: {
                fromUserId: fromUserId
            }
        })

        let result: MessageModel[] = []

        for (let message of messages) {
            let content = JSON.parse(message.content)

            result.push(new MessageModel({ ...message, content }))
        }

        return result
    }
}
