---
title: "docker + jenkins + vue"
description: "在宝塔中找到 /var/jenkins_home/tools/jenkins.plugins.nodejs.tools.NodeJSInstallation/node16/下面还有一层。使用vite去创建项目,然后在github上面新建一个仓库，上传到仓库里面。打开2000的端口，这个时候会使用jenkins密码。本地对代码进行修改，提交代码到github成功触发。方案一：通过宝塔控制面板去安装jenkins。端口，一定要把端口放开。测试node是否生效。"
pubDate: 2023-06-27T06:20:58Z
category: "default"
tags: ["docker", "jenkins", "vue.js"]
author: "zhuzhongqian"
cover: "https://vip.sunrise1024.top/uploads/2025/10/13/maple-6678635.jpg"
readingTime: 7
---
## 第一步安装docker
- 方案一： 通过宝塔控制面板去安装docker
![宝塔面板应用商店搜索 docker 的界面，列表中有宝塔 Docker 模块和 Docker 管理器](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/cc6057d8894b5ba831f87251b3d2e4d9.png)
![宝塔面板 Docker 页面：列出 nextcloud、redis、jenkins、gitlab-ce 等一键部署项目，并提示当前未安装 docker](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/d8360ecc03edc8d5af6e0a283a3fdbe4.png)

## 第二步安装jenkins
- 方案一：通过宝塔控制面板去安装jenkins
    - 使用命令去安装 docker pull jenkins/jenkins
    - 通过命令去启动jenkins
    ```js
    docker run > -itd -u root  -p 2000:8080  -v /var/jenkins_home:/var/jenkins_home  -v /var/run/docker.sock:/var/run/docker.sock  -v /usr/bin/docker:/usr/bin/docker  --name jenkins-master >
    ```
    ``一定要把端口放开``打开2000的端口，这个时候会使用jenkins密码
    使用命令 `docker ps`查看当前启动的容器
    使用`docker logs 加容器的名称`

    ![终端执行 docker ps 与 docker logs jenkins：显示 Jenkins 容器端口 2000→8080 及初始密码](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/bd4d089ada72087de2305ab41eca1d9c.png)
    
    ![Jenkins 新手入门页面：列出 Folders、OWASP Markup、Git、Pipeline、简体中文本地化等推荐插件](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/51cc6f4b1316e6fdafdfefbeaddd692b.png)


## 第三步配置jinkins的插件

- 安装ssh跟github跟nodejs之后进行重启，直接重启docker这个服务，通过宝塔去重启

![Jenkins 插件管理页：可用插件列表包含 NodeJS、SSH Agent、Publish Over SSH、SSH Pipeline Steps 等](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/bc2211ea98575f80440980172aa108c7.png)

![宝塔 Docker 容器列表：jenkins 与 jenkins-master 容器运行中，端口映射 2000→8080](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/e6f02ded7489e29e1646180559c56c73.png)

在全局配置下 使用淘宝镜像网站：<https://npm.taobao.org/mirrors/node/>

![Jenkins 全局工具配置：新增 NodeJS 别名 node16，自动安装地址填淘宝镜像的 node-v16.6.0-linux-x64.tar.gz](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/444cd50bf1720fda77b589be5ed49e2f.png)

测试node是否生效

![Jenkins 项目 demo 的构建配置：勾选 Provide Node & npm bin/ folder to PATH 并选择 node16，构建步骤为执行 shell 输出“成功”](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/c4a5681e5f63ee823bf94a9430bb2a3c.png)

如果报错 

![Jenkins 控制台输出报错：解压 Node 后找不到可执行文件，构建失败（FAILURE）](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/a3ae06c64b273e64704fdf5b6aeaccf1.png)
在宝塔中找到 /var/jenkins_home/tools/jenkins.plugins.nodejs.tools.NodeJSInstallation/node16/下面还有一层 

![宝塔文件管理器：node16 目录下解压出的实际文件夹是 node-v16.6.0-linux-x64](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/6d94914747db16323692a91545d58a7b.png)

![Jenkins 全局工具配置：取消 NodeJS 自动安装，把安装目录改为 node-v16.6.0-linux-x64 的完整路径](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/6c87578854e70aa439ee9ae364f431c4.png)

成功解决 
![Jenkins 控制台输出：构建 #2 成功，node -v 输出 v16.6.0](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/e3e4151d7b07c544ae8c87b9bb489d1d.png)
## 第四步初始化项目
使用vite去创建项目,然后在github上面新建一个仓库，上传到仓库里面
## 第五步创建流水线

![Jenkins 添加凭据表单：类型为 Username with password，填写 GitHub 账号和密码，描述为 github账号](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/de1535c4939e238b4c8c8803fa7a93a0.png)

![Jenkins 添加凭据表单：类型为 Username with password，填写 GitHub 账号和密码，描述为 github账号](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/575d45258a497f7c1c18ff683d61aaab.png)

![Jenkins 源码管理配置：Branches to build 填写 main](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/8debe694df2ad8f620b9d495ad48da7b.png)

![Jenkins 构建触发器选项列表：触发远程构建、其他工程构建后触发、定时构建、GitHub hook trigger、轮询 SCM 等](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/ff0e8b2aa01cdb902ba51bbfc8264896.png)

![Jenkins 构建环境配置：勾选 Provide Node & npm bin/ folder to PATH 并选择 node16，下方列有 SSH Agent 等选项](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/c78cdee6a53177f3ba646c47b984a9b9.png)

![Jenkins 执行 shell 构建脚本：node -v、yarn、npm run build，然后停止旧 nginx 容器并以 20000→80 端口重新运行](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/46380b1e61768998b30e7f941ebe9efc.png)

### 报错
![Jenkins 控制台输出报错：克隆 GitHub 仓库失败，连接 github.com 的 443 端口超时](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/b152ac4f0a4be39a2b300aa973aa57d6.png)
- 方案一

![GitHub 仓库 Webhooks 设置页：Payload URL 填写服务器地址加端口与 /github-webhook/，选择 push 事件触发](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/dc34456ddf849f2d5e5427100a2b053c.png)

- 方案二 重试

## 完成
访问`20000`端口，一定要把端口放开

![浏览器访问 123.249.75.75:20000，显示 Vite + Vue 默认欢迎页](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/0bc616ab097c4aec547e53226f9e0a9a.png)

本地对代码进行修改，提交代码到github成功触发

![Jenkins 首页任务列表：显示 demo 与 Vite 两个项目的上次成功、失败时间和构建耗时](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/82318a9dd8a56dcf5094eb602249f872.png)

访问20000端口

![修改代码并重新构建后，再次访问 123.249.75.75:20000 的页面效果](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/39b0d04364d7bcb7306ba9c3af75e87a.png)

说明修改成功
