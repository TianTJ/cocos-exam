/**
按照要求在 {@link Q2.onStartBtnClick} 中编写一段异步任务处理逻辑，具体执行步骤如下：
1. 调用 {@link Q2.loadConfig} 加载配置文件，获取资源列表
2. 根据资源列表调用 {@link Q2.loadFile} 加载资源文件
3. 资源列表中的所有文件加载完毕后，调用 {@link Q2.initSystem} 进行系统初始化
4. 系统初始化完成后，打印日志

- 附加要求
1. 加载文件时，需要做并发控制，最多并发 3 个文件
2. 加载文件时，需要添加超时控制，超时时间为 5 秒
3. 加载文件失败时，需要对单文件做 backoff retry 处理，重试次数为 3 次
4. 对错误进行捕获并打印输出
*/

const { ccclass, property } = cc._decorator;

@ccclass
export default class Q2 extends cc.Component {
    public async onStartBtnClick() {
        // TODO: 请在此处开始作答
        try {
            const files = await this.loadConfig();

            await this.loadFiles(files);

            await this.initSystem();

            cc.log("系统初始化完成！");

        } catch (error) {
            cc.log(error);
        }
    }

    // #region 以下是辅助测试题而写的一些 mock 函数，请勿修改

    /**
     * 加载配置文件
     * @returns 文件列表
     */
    public async loadConfig(): Promise<string[]> {
        return new Promise((resolve, reject) => {
            console.log('load config start');
            setTimeout(() => {
                if (Math.random() > 0.01) {
                    console.log('load config success');
                    const files: string[] = [];
                    for (let i = 0; i < 100; i++) {
                        files.push(`file-${i}`);
                    }
                    resolve(files);
                } else {
                    console.log('load config failed');
                    reject();
                }
            }, 1000);
        });
    }

    /**
     * 加载文件
     * @param file 
     * @returns 
     */
    public async loadFile(file: string): Promise<void> {
        return new Promise((resolve, reject) => {
            console.log(`load file start: ${file}`);
            setTimeout(() => {
                if (Math.random() > 0.01) {
                    console.log(`load file success: ${file}`);
                    resolve();
                } else {
                    console.log(`load file failed: ${file}`);
                    reject();
                }
            }, Math.floor(Math.random() * 2000) + 1000);
        });
    }

    /**
     * 初始化系统
     * @returns 
     */
    public async initSystem(): Promise<void> {
        return new Promise((resolve, reject) => {
            console.log('init system start');
            setTimeout(() => {
                console.log('init system success');
                resolve();
            }, 1000);
        });
    }
    public async repeatedlyloadfile(file: string): Promise<void> {
        let loadnum = 0;
        while (loadnum <= 3) {
            try {
                // 带超时的加载
                await this.loadfiletimeout(file);
                cc.log('重复加载成功');
                return;
            } catch (error) {
                loadnum++;
                if (loadnum > 3) {
                    cc.log('3次加载失败');
                }
            }
        }
    }
    private async loadFiles(files: string[]): Promise<void> {
        var loadfilelist = new Array<{ promise: Promise<void>, index: number }>();
        let index = 0;
        var processfile = async (file: string): Promise<void> => {
            try {
                await this.repeatedlyloadfile(file);
            } catch (error) {
                cc.log(error)
            }
        };

        const initialCount = files.length < 3 ? files.length : 3
        for (let i = 0; i < initialCount; i++) {
            var task = {
                promise: processfile(files[index++]),
                index: i
            }
            loadfilelist.push(task);
        }

        while (loadfilelist.length > 0) {
            try {
                const racePromises = loadfilelist.map((item, i) =>
                    item.promise.then(() => i)
                        .catch(() => i)
                );
                const completedindex = await Promise.race(racePromises)
                loadfilelist.splice(completedindex, 1);
                if (index < files.length) {
                    const newtask = {
                        promise: processfile(files[index++]),
                        index: loadfilelist.length
                    }
                    loadfilelist.push(newtask);
                }

            } catch (error) {

                cc.log(error)
            }
        }
    }
    public async loadfiletimeout(file: string): Promise<void> {
        return new Promise(async (resolve, reject) => {
            let timeout = setTimeout(() => { reject('超时'); }, 5000);
            try {
                await this.loadFile(file);
                clearTimeout(timeout);
                resolve();
            } catch (error) {
                clearTimeout(timeout);
                reject(error);
            }
        });
    }
    // #endregion
}
