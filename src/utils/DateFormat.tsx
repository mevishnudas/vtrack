const formatDate = (dateValue:Date) => {
  const d = new Date(dateValue);

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${day}-${month}-${year}`;
}

function formatDate02(dateStr:Date) {
  const date = new Date(dateStr);
  const options = { month: 'short', day: '2-digit' };
  const monthDay = date.toLocaleDateString('en-US', options); // "Sep 04"
  const year = date.getFullYear();
  return `${monthDay}-${year}`; // "Sep 04-2026"
}

export {formatDate,formatDate02};