export enum UserType {
    STUDENT = "student",
    TEACHER = "teacher",
    ADMINISTRATOR = "administrator"
}

export interface User {
    id: number | null
    name: string
    hashedPassword: string
    type: UserType
    lesson: number[]
}

export interface Lesson {
    id: number | null
    description: string | null
    chapter: Chapter[]
    homework: Homework[]
    notification: Notify[]
    student: number[]
    ownerId: number
    cover: string | null
    name: string
}

export interface Chapter {
    id: number | null
    name: string
    content: any
    lessonId: number
}

export interface Homework {
    id: number | null
    content: any
    lessonId: number
    problem: Problem[]
    result: SubmitRecord[]
    time: Date
}

export interface SubmitRecord {
    id: number | null
    content: any
    homeworkId: number
    userId: number
}

export interface Problem {
    id: number | null
    type: string
    option: any
    homeworkId: number
    analysis: any
    question: string
}

export interface Message {
    id: number | null
    content: any
    time: Date
    fromUserId: number
    toUserId: number
}

export interface Notify {
    id: number | null
    content: any
    time: Date | null
    authorId: number
    domainId: number | null
}