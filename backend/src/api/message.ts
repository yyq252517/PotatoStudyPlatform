import { Request, Response } from "express-serve-static-core"
import { getUserIdByToken } from "./user.js"


import config from "../config.js"
import log4js from "log4js"
import { MessageModel } from "../model/MessageModel.js"

const logger = log4js.getLogger("message")
logger.level = config.logLevel

export function getMyMessageList(req: Request, res: Response) {
    logger.trace("getMyMessageList")

    const { token } = req.body
    const studentId = getUserIdByToken(token)
    if (studentId === undefined) {
        res.status(401).send({ "success": false, "message": "unauthorized" })
        return
    }

    MessageModel.findByToUser(studentId).then(messages => {
        const result = messages.map(message => {
            return message.message
        })

        logger.trace("myMessageList:", result)

        res.status(200).send({
            "success": true, "messages": result
        })
    }).catch(e => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}