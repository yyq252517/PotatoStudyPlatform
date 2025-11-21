import { snackbar } from "mdui"
import config from "../config"

export const html = /*html*/`
<div style="width: 100%;display: flex;flex-direction: column;gap: 1rem;">


    <div id="homework" style="display: flex;flex-direction: column;gap: 1rem;"></div>

    <mdui-button id="submit-btn" full-width style="margin: 0 2rem;">提交</mdui-button>

</div>
`

export function init(id: string) {

    let homework: any = []
    let finished: boolean = false

    Promise.all([
        fetch(config.apiEndpoint + '/homeworks/my-list', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ token: localStorage.getItem('token') })
        }).then(res => res.json()),
        fetch(config.apiEndpoint + '/homeworks/' + id + '/finish', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ token: localStorage.getItem('token') })
        }).then(res => res.json())
    ]).then(results => {
        const homeworkData = results[0]
        const finishData = results[1]

        if (homeworkData.success) {
            console.log(homeworkData.homeworkList)
            homework = homeworkData.homeworkList.find((item: any) => item.id == id).problem
            console.log("homework", homework)
        } else {
            snackbar({ message: "获取作业失败" })
        }

        if (finishData.success) {
            console.log(finishData.hasSubmited)
            finished = finishData.hasSubmited
        } else {
            snackbar({ message: "获取作业完成信息失败" })
        }

        render()
    }).catch(error => {
        console.error('Error:', error)
    })


    function render() {
        const homeworkHtml = homework.map((question: any, index: number) => {
            return /*html*/`
            <mdui-card style="margin: 0 2rem;flex-grow: 1;padding: 1.5rem;">
                <div style="font-size: larger;font-weight: bold;margin-bottom: 0.5rem;"><span style="opacity: 0.5;margin-right: 0.5rem;">${index + 1}.</span> ${question.question}</div>
                <div style="display: flex;gap: 0.5rem;flex-direction: column;">
                    ${question.type == "select" ? /*html*/`
                    <mdui-radio-group class="answer-select" questionId="${question.id}" value="">
                        ${question.option.map((option: any) => /*html*/`<mdui-radio style="width: 100%;" value="${option}">${option}</mdui-radio>`).join("")}
                    </mdui-radio-group>
                    ` : /*html*/`
                    <mdui-text-field class="answer-input" questionId="${question.id}" label="答案"></mdui-text-field>
                    `}
                </div>
                ${finished ?  /*html*/`
                    <div style="margin-top: 1rem;">答案解析：</div>
                    <div>${question.analysis}</div>
                        `: ""}
            </mdui-card>
            `
        }).join("")
        document.getElementById("homework")!.innerHTML = homeworkHtml
        if (finished) {
            document.getElementById("submit-btn")!.setAttribute("disabled", "true")
            document.getElementById("submit-btn")!.innerHTML = "已提交"
        }
        loadAnswers()
        console.log(homeworkHtml)
    }

    document.getElementById("submit-btn")!.addEventListener("click", () => {
        const answers: any[] = []
        homework.forEach((question: any) => {
            const answer = document.querySelector(`[questionId="${question.id}"]`)
            if (question.type == "select") {
                answers.push({ id: question.id, answer: (answer as any).value })
            } else {
                answers.push({ id: question.id, answer: (answer as any).value })
            }
        })
        console.log(answers)

        const item = {
            id: id,
            answers: answers
        }
        let temp = JSON.parse(localStorage.getItem('homework-answers') || "[]")
        console.log(temp)
        temp.push(item)
        localStorage.setItem('homework-answers', JSON.stringify(temp))

        const _ = { token: localStorage.getItem('token'), content: answers }
        fetch(config.apiEndpoint + '/homeworks/' + id + '/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(_)
        }).then(res => res.json()).then(data => {
            if (data.success) {
                snackbar({ message: "提交成功" })
                setTimeout(() => {
                    location.reload()
                }, 1000)
            } else {
                snackbar({ message: "提交失败" })
            }
        })

    })

    function loadAnswers() {
        const answers = JSON.parse(localStorage.getItem('homework-answers') || "[]")
        console.log(answers)
        answers.forEach((item: any) => {
            if (item.id == id) {
                homework.forEach((question: any) => {
                    const answer = item.answers.find((answer: any) => answer.id == question.id)
                    if (answer) {
                        const answerElement = document.querySelector(`[questionId="${question.id}"]`)
                        if (question.type == "select") {
                            (answerElement as any).value = answer.answer
                        } else {
                            (answerElement as any).value = answer.answer
                        }
                    }
                })
            }
        })
    }


}