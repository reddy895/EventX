/**
 * Helper utility to trigger CSV and PDF download in browser
 */
export const downloadCSV = (filename, content) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportLeaderboardToCSV = (rankedSubmissions, eventName = 'Event') => {
  const headers = ['Rank', 'Team Name', 'Project Title', 'Category', 'Average Score (out of 100)', 'Total Judged Evaluations', 'Project URL'];
  const rows = rankedSubmissions.map((item) => [
    item.rank,
    `"${item.teamName || ''}"`,
    `"${item.title || ''}"`,
    `"${item.category || ''}"`,
    item.averageScore,
    item.scoreCount,
    `"${item.projectUrl || ''}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const cleanName = eventName.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
  downloadCSV(`${cleanName}-leaderboard.csv`, csvContent);
};

export const printSummaryReport = () => {
  window.print();
};
