package com.campushelper.storage;

import lombok.extern.slf4j.Slf4j;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * 本地磁盘存储实现：文件写入 root/folder/name，通过 /media/** 静态资源规则对外提供。
 */
@Slf4j
public class LocalFileStorage implements FileStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("png", "jpg", "jpeg", "gif", "webp");

    private final Path root;

    public LocalFileStorage(String dir) {
        this.root = Paths.get(dir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(root);
        } catch (IOException e) {
            throw new IllegalStateException("无法创建上传目录: " + root, e);
        }
    }

    @Override
    public String upload(MultipartFile file, String folder) {
        String ext = org.springframework.util.StringUtils.getFilenameExtension(file.getOriginalFilename());
        String lowerExt = ext == null ? "" : ext.toLowerCase(Locale.ROOT);
        if (!ALLOWED_EXTENSIONS.contains(lowerExt)) {
            throw new IllegalArgumentException("只允许上传 png、jpg、jpeg、gif、webp 格式的图片");
        }
        String name = UUID.randomUUID() + "." + lowerExt;
        Path target = root.resolve(folder).resolve(name).normalize();
        if (!target.startsWith(root)) {
            throw new IllegalArgumentException("非法路径");
        }
        try {
            Files.createDirectories(target.getParent());
            file.transferTo(target);
            return "/media/" + folder + "/" + name;
        } catch (IOException e) {
            throw new IllegalStateException("文件保存失败", e);
        }
    }

    @Override
    public void delete(String url) {
        if (url == null || !url.startsWith("/media/")) {
            return;
        }
        Path target = root.resolve(url.substring("/media/".length())).normalize();
        if (!target.startsWith(root)) {
            return;
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException e) {
            log.warn("删除本地文件失败: {}", target);
        }
    }
}
