import { Request, Response } from "express-serve-static-core"
import { getUserIdByToken } from "./user.js"
import { ProblemModel } from "../model/ProblemModel.js"
import OpenAI from "openai"


import config from "../config.js"
import log4js from "log4js"

const logger = log4js.getLogger("intelligent")
logger.level = config.logLevel

export async function getProblemAnalysis(req: Request, res: Response) {
    const {problem, option, token} = req.body
    const userId = getUserIdByToken(token)

    if (!userId) {
        res.status(401).send("Unauthorized")
        return
    }


    let prompt = "对于题目：" + problem + "，"
    if (option.length == 0) {
        prompt += "请给出正确答案。"
    } else {
        prompt += "请给出正确选项："
        for (let i = 0; i < option.length; i++) {
            prompt += option[i]
            if (i != option.length - 1) {
                prompt += "、"
            }
        }
        prompt += "。"
    }

    prompt += "并给出答案解析。注意：除了答案与解析外，不要输出任何其他内容。"

    logger.info(prompt)

    const client = new OpenAI({
        apiKey: config.openAIKey,    
        baseURL: config.openAIBaseURL,
        // dangerouslyAllowBrowser: true,
    })

    client.chat.completions.create({
        model: config.openAIModel,         
        messages: [
            { role: "system", content: "你是 Kimi，由 Moonshot AI 提供的人工智能助手，你更擅长中文和英文的对话。你会为用户提供安全，有帮助，准确的回答。同时，你会拒绝一切涉及恐怖主义，种族歧视，黄色暴力等问题的回答。Moonshot AI 为专有名词，不可翻译成其他语言。"},
            { role: "user", content: prompt}
        ],
        temperature: 0.3
    }).then((completion: any) => {
        res.status(200).send({"success": true, "analysis": completion.choices[0].message.content})
        logger.info(completion.choices[0].message)

    }, (error: any) => {
        logger.error(error)
        res.status(500).send({"success": false, "mesage": error.message})

    }).catch((e) => {
        logger.error(e)
        res.status(500).send({"success": false, "message": "internal server error"})
    })
    

}
