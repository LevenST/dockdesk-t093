export function createRecentFiles(paths = []) {
  return [...paths];
}

export function recordRecentFile(recentFiles, filePath, limit = 8) {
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
