import * as user from './user.js'
import * as utils from './utils.js'
import * as upload from './upload.js'
import * as lesson from './lesson.js'
import * as homework from './homework.js'
import * as message from './message.js'
import * as notification from './notification.js'
import * as intelligent from './intelligent.js'

const api = {
    user: user,
    utils: utils,
    upload: upload,
    message: message,
    lesson: lesson,
    intelligent: intelligent,
    homework: homework,
    notification: notification
}

export default api