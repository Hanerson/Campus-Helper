# TracePulse vendored Maven repository

`io.tracepulse:tracepulse-spring-boot-starter:0.1.0-SNAPSHOT` is not published to Maven Central, so a copy of the
parent POM and the Starter JAR lives in this directory. `backend/pom.xml` registers it as a `file://` Maven
repository so clean checkouts and CI builds can resolve the dependency without touching the local `~/.m2` repository.

- Source: `D:\projects\TracePulse`, version `0.1.0-SNAPSHOT`
- The JAR includes the Spring Boot 4 compatibility fix in `TracePulseResolver` (the relocated `ErrorController`);
  it still supports the original Spring Boot 3.5.16 baseline.
- To refresh after changing TracePulse, run with JDK 21 in the TracePulse root:

```powershell
.\mvnw.cmd -pl tracepulse-spring-boot-starter -am install -DskipTests
```

Then copy the `tracepulse-parent` and `tracepulse-spring-boot-starter` trees from
`%USERPROFILE%\.m2\repository\io\tracepulse\` over this directory (leave out `_remote.repositories`).
Rename every `maven-metadata-local.xml` to `maven-metadata.xml`, including the two artifact-level files,
and regenerate the matching `.sha1` files for the POM, JAR and metadata files.

TracePulse is distributed under the MIT license; its license is copied to
[`io/tracepulse/LICENSE`](io/tracepulse/LICENSE).
