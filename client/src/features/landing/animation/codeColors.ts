const KEYWORD =
  /^(import|from|export|async|function|let|const|for|try|return|await|catch|throw|new|type)$/;
const TOKEN =
  /(\/\/.*$)|("[^"]*"?)|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(\s+)|([^\sA-Za-z_"\d]+)/g;

function colorOf(match: RegExpExecArray) {
  if (match[1]) return "#7a919b";
  if (match[2]) return "#ffb38f";
  if (match[3]) return "#f2c14e";
  if (match[4]) {
    if (KEYWORD.test(match[0])) return "#7fc3db";
    return /^[A-Z]/.test(match[0]) ? "#9fe3c9" : "#c5d3d9";
  }
  if (match[5]) return "#c5d3d9";
  return "#93a9b3";
}

export function codeColors(src: string): string[] {
  const colors: string[] = [];
  const re = new RegExp(TOKEN);
  let match: RegExpExecArray | null;
  while ((match = re.exec(src))) {
    const color = colorOf(match);
    for (let i = 0; i < match[0].length; i++) colors.push(color);
  }
  return colors;
}
