package com.campushelper.storage;

/**
 * 媒体 URL 归属判定工具。
 *
 * <p>由 {@link LocalFileStorage} 生成的 URL 形如
 * {@code /media/<kind>/<stuId>/<uuid>.<ext>}。只有同一上传者的该目录下文件才可被删除或认领。</p>
 */
public final class MediaUrls {

    private MediaUrls() {
    }

    /**
     * 判断 URL 是否为指定用户上传到指定目录的媒体文件。
     *
     * @param url   媒体 URL
     * @param kind  目录类型（avatars / tasks）
     * @param stuId 上传者学号
     * @return 是否归属该用户
     */
    public static boolean isOwnedBy(String url, String kind, String stuId) {
        if (url == null || kind == null || stuId == null || stuId.isBlank()) {
            return false;
        }
        if (!url.startsWith("/media/")) {
            return false;
        }
        // 拒绝路径穿越，避免借用合法前缀访问他人目录
        if (url.contains("..") || url.contains("\\")) {
            return false;
        }
        return url.startsWith("/media/" + kind + "/" + stuId + "/");
    }

    /**
     * 是否为本站本地媒体 URL（以 /media/ 开头）。
     */
    public static boolean isMediaUrl(String url) {
        return url != null && url.startsWith("/media/");
    }
}
