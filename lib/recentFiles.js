export function createRecentFiles(paths = []) {
  return [...paths];
}

export function recordRecentFile(recentFiles, filePath, limit = 8) {
  const filtered = recentFiles.filter((candidate) => candidate !== filePath);
  filtered.unshift(filePath);
  if (filtered.length > limit) {
    filtered.length = limit;
  }
  recentFiles.length = 0;
  recentFiles.push(...filtered);
  return recentFiles;
}

export function removeRecentFile(recentFiles, filePath) {
  return recentFiles.filter((candidate) => candidate !== filePath);
}
