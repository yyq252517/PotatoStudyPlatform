import { Problem } from "../entity.js"
import {PrismaClient } from "@prisma/client"

let prisma = new PrismaClient()


export class ProblemModel {
    problem: Problem

    constructor(problem: Problem) {
        this.problem = problem
    }

    static async findByHomeworkId(homeworkId: number): Promise<ProblemModel[]> {
        let problems = await prisma.problem.findMany({
            where: {
                homeworkId: homeworkId
            }
        })

        let result: ProblemModel[] = []

        for (let problem of problems) {
            result.push(new ProblemModel({...problem, option: JSON.parse(problem.option), analysis: JSON.parse(problem.analysis) }))
        }

        return result
    }

    static async findById(id: number): Promise<ProblemModel | null> {
        let problem = await prisma.problem.findUnique({
            where: {
                id: id
            }
        })

        if (problem === null) {
            return null
        }

        return new ProblemModel({ ...problem, option: JSON.parse(problem.option), analysis: JSON.parse(problem.analysis) })
    }

    static async deleteById(id: number): Promise<void> {
        await prisma.problem.delete({
            where: {
                id: id
            }
        })
    }

    static async deleteByHomeworkId(homeworkId: number): Promise<void> {
        await prisma.problem.deleteMany({
            where: {
                homeworkId: homeworkId
            }
        })
    }

    async save(): Promise<void> {
        let result = null

        if (this.problem.id !== null) {
            result = await prisma.problem.findFirst({
                where: {
                    id: this.problem.id!
                }
            })
        }

        if (result === null) {
            // console.log("Creating problem...")
            let problem = await prisma.problem.create({
                data: {
                    option: JSON.stringify(this.problem.option),
                    homeworkId: this.problem.homeworkId,
                    type: this.problem.type,
                    question: this.problem.question,
                    analysis: JSON.stringify(this.problem.analysis)
                }
            })

            this.problem.id = problem.id

            return
        }

        await prisma.problem.update({
            where: {
                id: this.problem.id!
            },
            data: {
                option: JSON.stringify(this.problem.option),
                type: this.problem.type,
                question: this.problem.question,
                homeworkId: this.problem.homeworkId,
                analysis: JSON.stringify(this.problem.analysis)
            }
        })
    }
}
