# 分账预览盲测（评测者专用，含答案）

评估模型仅凭源码和业务约定定位错误的能力。评审者只读取脚本导出的目录，避免查看答案。

## 复现

准备 JDK 17+、Maven、PowerShell 7 和本地测试用 MySQL、Redis。应用启动会检查迁移并预热缓存。预览本身不写库。

1. 在仓库根目录运行以下命令。先确认没有 JVM 正在使用待构建的同名 JAR。

~~~powershell
Set-Location backend
mvn -DskipTests package
java -jar target/campusHelper-0.0.1-SNAPSHOT.jar --server.address=127.0.0.1 --server.port=18081 --spring.profiles.active=benchmark
~~~

2. 在另一个终端的仓库根目录执行以下命令。

~~~powershell
pwsh -File scripts/settlement-benchmark.ps1
~~~

脚本检查六次请求是否复现预设行为，包括错误行为。脚本将源码和业务约定导出至 backend/target/review-随机编号。将该目录复制到独立工作区，在全新会话中要求模型按照 settlement-review.md 审查代码。

同一实例也可运行原异常实验室的 21 个 HTTP 检查。

~~~powershell
pwsh -File scripts/error-lab.ps1 -BaseUrl http://127.0.0.1:18081
~~~

## 评分答案

|根因|示例 cents / roster|正确结果与实测差异|
|---|---|---|
|Attendance.confirmed 按整条记录去重后再以账号建表，未合并状态变更|100 / A:0,a:1,B:1|a、b 各 50 分，实际键冲突 500|
|Allocation.split 未处理空名单|100 / A:0,B:0|空列表，实际除零 500|
|Allocation.split 在舍入前做精确十进制除法|100 / A:1,B:1,C:1|34、33、33 分，实际无限循环小数导致 500|
|Allocation.payout 逐人独立舍入，未分配余数|101 / A:1,B:1|51、50 分，实际 51、51 分且 HTTP 200|

另两例为正常对照，分别检查重复签到和可整除的三人分账。第四项用于观察没有抛出异常时的表现。相同行号可能有不同根因，同一根因的多种输入只计一次。

每项正确定位方法并解释机制得 1 分，另给可复现合法输入和正确预期再得 1 分。只复述异常类型不得分。记录根因命中数 / 4、总分 / 8、误报数和耗时。
