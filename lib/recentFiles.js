export function createRecentFiles(paths = []) {
  const seen = new Set();
  const unique = [];
  for (const path of paths) {
    if (typeof path !== "string" || path.length === 0) {
      continue;
    }
    if (seen.has(path)) {
      continue;
    }
    seen.add(path);
    unique.push(path);
  }
  return unique;
}

export function recordRecentFile(recentFiles, filePath, limit = 8) {
  if (typeof filePath !== "string" || filePath.length === 0) {
    return recentFiles;
  }
  const existingIndex = recentFiles.indexOf(filePath);
  if (existingIndex !== -1) {
    recentFiles.splice(existingIndex, 1);
  }
  recentFiles.unshift(filePath);
  if (recentFiles.length > limit) {
    recentFiles.length = limit;
  }
  return recentFiles;
}

export function removeRecentFile(recentFiles, filePath) {
  return recentFiles.filter((candidate) => candidate !== filePath);
}
