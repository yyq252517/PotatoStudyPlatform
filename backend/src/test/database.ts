import { PrismaClient } from '@prisma/client'
import assert from 'node:assert'
import { hash } from 'node:crypto'
import { User, UserType } from '../entity.js'

import { UserModel } from '../model/UserModel.js'
import { LessonModel } from '../model/LessonModel.js'
import { ChapterModel } from '../model/ChapterModel.js'
import { levels } from 'log4js'

const prisma = new PrismaClient()

async function main() {
    // await prisma.message.deleteMany()
    // await prisma.problem.deleteMany()
    // await prisma.submitRecord.deleteMany()
    // await prisma.homework.deleteMany()
    // await prisma.notification.deleteMany()
    // await prisma.chapter.deleteMany()
    // await prisma.lesson.deleteMany()

    // await prisma.message.create({
    //     data: {
    //         content: "{\"text\": \"test message1\"}",
    //         toUserId: 1,
    //         fromUserId: 2,
    //         time: new Date()
    //     }
    // })

    // await prisma.message.create({
    //     data: {
    //         content: "{\"text\": \"test message2\"}",
    //         toUserId: 2,
    //         fromUserId: 1,
    //         time: new Date()
    //     }
    // })

    // // initially database should be empty
    // // let allUsers = await prisma.user.findMany()
    // // assert.deepStrictEqual(allUsers, [])

    // // await prisma.user.create({
    // //     data: {
    // //         id: 1,
    // //         name: "yyq",
    // //         hashedPassword: hash("SHA256", "123456"),
    // //         type: "student"
    // //     }
    // // })

    // let testLesson = {
    //     id: null,
    //     name: "test lesson",
    //     description: "test lesson",
    //     chapter: [],
    //     homework: [],
    //     notification: [],
    //     student: [],
    //     ownerId: 1,
    //     cover: null,
    // }

    // await new LessonModel(testLesson).save()

    // let lesson = (await LessonModel.findByOwnerId(1))[0].lesson

    // let lessonId = lesson.id!

    // lesson.chapter.push({
    //     id: null,
    //     name: "chapter1",
    //     content: {"text":"content1"},
    //     lessonId: lessonId
    // })

    // lesson.homework.push({
    //     id: null,
    //     content: {"text":"homework1 content1"},
    //     lessonId: lessonId,
    //     problem: [],
    //     result: []
    // })

    // await new LessonModel(lesson).save()

    // lesson = (await LessonModel.findById(lessonId))!.lesson

    // lesson.homework[0].problem.push({
    //     id: null,
    //     content: {"text":"problem1"},
    //     homeworkId: lesson.homework[0].id!,
    //     analysis: {"text":"analysis1"}
    // })

    // lesson.homework[0].result.push({
    //     id: null,
    //     content: {"text":"result1"},
    //     userId: 1,
    //     homeworkId: lesson.homework[0].id!
    // })

    // lesson.notification.push({
    //     id: null,
    //     content: {"text":"notification1"},
    //     authorId: 1,
    //     domainId: lessonId,
    //     time: new Date()
    // })

    // console.log(lesson)

    // await new LessonModel(lesson).save()

    // lesson = (await LessonModel.findById(lessonId))!.lesson

    // // lesson = lessons[0].lesson

    // console.log(lesson)

    // let chapterId = lesson.chapter[0].id!
    // await ChapterModel.deleteById(chapterId)
    
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })