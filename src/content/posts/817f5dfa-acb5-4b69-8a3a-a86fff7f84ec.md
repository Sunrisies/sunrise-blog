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
![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/cc6057d8894b5ba831f87251b3d2e4d9.png)
![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/d8360ecc03edc8d5af6e0a283a3fdbe4.png)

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

    ![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/bd4d089ada72087de2305ab41eca1d9c.png)
    
    ![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/51cc6f4b1316e6fdafdfefbeaddd692b.png)


## 第三步配置jinkins的插件

- 安装ssh跟github跟nodejs之后进行重启，直接重启docker这个服务，通过宝塔去重启

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/bc2211ea98575f80440980172aa108c7.png)

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/e6f02ded7489e29e1646180559c56c73.png)

在全局配置下 使用淘宝镜像网站：<https://npm.taobao.org/mirrors/node/>

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/444cd50bf1720fda77b589be5ed49e2f.png)

测试node是否生效

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/c4a5681e5f63ee823bf94a9430bb2a3c.png)

如果报错 

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/a3ae06c64b273e64704fdf5b6aeaccf1.png)
在宝塔中找到 /var/jenkins_home/tools/jenkins.plugins.nodejs.tools.NodeJSInstallation/node16/下面还有一层 

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/6d94914747db16323692a91545d58a7b.png)

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/6c87578854e70aa439ee9ae364f431c4.png)

成功解决 
![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/e3e4151d7b07c544ae8c87b9bb489d1d.png)
## 第四步初始化项目
使用vite去创建项目,然后在github上面新建一个仓库，上传到仓库里面
## 第五步创建流水线

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/de1535c4939e238b4c8c8803fa7a93a0.png)

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/575d45258a497f7c1c18ff683d61aaab.png)

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/8debe694df2ad8f620b9d495ad48da7b.png)

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/ff0e8b2aa01cdb902ba51bbfc8264896.png)

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/c78cdee6a53177f3ba646c47b984a9b9.png)

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/46380b1e61768998b30e7f941ebe9efc.png)

### 报错
![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/b152ac4f0a4be39a2b300aa973aa57d6.png)
- 方案一

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/dc34456ddf849f2d5e5427100a2b053c.png)

- 方案二 重试

## 完成
访问`20000`端口，一定要把端口放开

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/0bc616ab097c4aec547e53226f9e0a9a.png)

本地对代码进行修改，提交代码到github成功触发

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/82318a9dd8a56dcf5094eb602249f872.png)

访问20000端口

![image.png](/images/posts/817f5dfa-acb5-4b69-8a3a-a86fff7f84ec/39b0d04364d7bcb7306ba9c3af75e87a.png)

说明修改成功
