import { Chapter } from "../entity.js"
import {PrismaClient } from "@prisma/client"

let prisma = new PrismaClient()

export class ChapterModel {
    chapter: Chapter

    constructor(chapter: Chapter) {
        this.chapter = chapter
    }

    async save(): Promise<void> {
        let result = null

        if (this.chapter.id !== null) {
            result = await prisma.chapter.findFirst({
                where: {
                    id: this.chapter.id!
                }
            })
        }

        if (result === null) {
            // console.log("Creating chapter...")
            let chapter = await prisma.chapter.create({
                data: {
                    name: this.chapter.name,
                    content: JSON.stringify(this.chapter.content),
                    lessonId: this.chapter.lessonId
                }
            })

            this.chapter.id = chapter.id

            return
        }

        await prisma.chapter.update({
            where: {
                id: this.chapter.id!
            },
            data: {
                name: this.chapter.name,
                content: JSON.stringify(this.chapter.content),
                lessonId: this.chapter.lessonId
            }
        })
    }

    static async findByLessonId(lessonId: number): Promise<ChapterModel[]> {
        let chapters = await prisma.chapter.findMany({
            where: {
                lessonId: lessonId
            }
        })

        let result: ChapterModel[] = []

        for (let chapter of chapters) {
            let content = JSON.parse(chapter.content)

            result.push(new ChapterModel({ ...chapter, content }))
        }

        return result
    }

    static async findById(id: number): Promise<ChapterModel | null> {
        // console.log("Finding chapter by id: " + id)

        let chapter = await prisma.chapter.findUnique({
            where: {
                id: id
            }
        })

        if (chapter === null) {
            return null
        }

        let content = JSON.parse(chapter.content)

        return new ChapterModel({ ...chapter, content })
    }

    static async deleteById(id: number): Promise<void> {
        let chapter = await prisma.chapter.findUnique({
            where: {
                id: id
            }
        })

        if (chapter === null) {
            return
        }

        await prisma.chapter.delete({
            where: {
                id: id
            }
        })
    }

    static async deleteByLessonId(lessonId: number): Promise<void> {
        await prisma.chapter.deleteMany({
            where: {
                lessonId: lessonId
            }
        })
    }
}
