function escapeLatex(str) {
  if (!str) return "";
  return String(str)
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/&/g, "\\&")
    .replace(/%/g, "\\%")
    .replace(/\$/g, "\\$")
    .replace(/#/g, "\\#")
    .replace(/_/g, "\\_")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}");
}

function generateLatexFromData(data) {
  const { personalInfo, summary, skills, experience, projects, education, certifications } = data;

  let latex = `\\documentclass[letterpaper,11pt]{article}
\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\input{glyphtounicode}
\\pagestyle{fancy}
\\fancyhf{}
\\fancyfoot{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}
\\addtolength{\\oddsidemargin}{-0.5in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1.0in}
\\addtolength{\\topmargin}{-.5in}
\\addtolength{\\textheight}{1.0in}
\\urlstyle{same}
\\raggedbottom
\\raggedright
\\titleformat{\\section}{\\vspace{-4pt}\\bfseries\\raggedright\\large}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]
\\pdfgentounicode=1
\\newcommand{\\resumeItem}[1]{\\item\\small{{#1 \\vspace{-2pt}}}}
\\newcommand{\\resumeSubheading}[4]{\\vspace{-2pt}\\item\\begin{tabular*}{0.97\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}\\textbf{#1} & \\textbf{\\small#2} \\\\\\textit{\\small#3} & \\textit{\\small #4} \\\\\\end{tabular*}\\vspace{-7pt}}
\\newcommand{\\resumeProjectHeading}[2]{\\item\\begin{tabular*}{0.97\\textwidth}{l@{\\extracolsep{\\fill}}r}\\small#1 & \\textbf{\\small#2} \\\\\\end{tabular*}\\vspace{-7pt}}
\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.15in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

\\begin{document}

`;

  // Header
  if (personalInfo) {
    latex += `\\begin{center}\n`;
    latex += `    {\\Huge \\textbf{${escapeLatex(personalInfo.name || "YOUR NAME")}}} \\\\ \\vspace{2pt}\n`;
    latex += `    {\\Large \\textbf{Full Stack Developer}} \\\\ \\vspace{2pt}\n`;
    latex += `    \\small ${escapeLatex(personalInfo.phone || "")} $|$ \\href{mailto:${escapeLatex(personalInfo.email || "")}}{${escapeLatex(personalInfo.email || "")}} $|$ \n`;
    
    if (personalInfo.links && personalInfo.links.length > 0) {
      const links = personalInfo.links.map(link => {
        let cleanUrl = link.url.replace(/^https?:\/\/(www\.)?/, "");
        return `\\href{${link.url}}{${escapeLatex(cleanUrl)}}`;
      }).join(` $|$ `);
      latex += `    ${links}\n`;
    }
    latex += `\\end{center}\n\n`;
  }

  // Summary
  if (summary) {
    latex += `\\section{Professional Summary}\n`;
    latex += `\\begin{itemize}[leftmargin=0in, label={}]\n`;
    latex += `    \\small{\\item{${escapeLatex(summary)}}}\n`;
    latex += `\\end{itemize}\n\n`;
  }

  // Experience
  if (experience && experience.length > 0) {
    latex += `\\section{Experience}\n`;
    latex += `\\resumeSubHeadingListStart\n`;
    experience.forEach(exp => {
      latex += `  \\resumeSubheading\n`;
      latex += `    {${escapeLatex(exp.company)}}{${escapeLatex(exp.dateRange)}}\n`;
      latex += `    {${escapeLatex(exp.position)}}{${escapeLatex(exp.location)}}\n`;
      if (exp.highlights && exp.highlights.length > 0) {
        latex += `    \\resumeItemListStart\n`;
        exp.highlights.forEach(highlight => {
          latex += `        \\resumeItem{${escapeLatex(highlight)}}\n`;
        });
        latex += `    \\resumeItemListEnd\n`;
      }
    });
    latex += `\\resumeSubHeadingListEnd\n\n`;
  }

  // Projects
  if (projects && projects.length > 0) {
    latex += `\\section{Projects}\n`;
    latex += `\\resumeSubHeadingListStart\n`;
    projects.forEach(proj => {
      latex += `  \\resumeProjectHeading\n`;
      let techString = proj.technologies ? ` $|$ \\emph{${escapeLatex(proj.technologies)}}` : '';
      let linkString = proj.link ? ` $|$ \\href{${proj.link}}{\\underline{Live Demo}}` : '';
      latex += `    {\\textbf{${escapeLatex(proj.title)}}${techString}${linkString}}{${escapeLatex(proj.date)}}\n`;
      if (proj.highlights && proj.highlights.length > 0) {
        latex += `    \\resumeItemListStart\n`;
        proj.highlights.forEach(highlight => {
          latex += `        \\resumeItem{${escapeLatex(highlight)}}\n`;
        });
        latex += `    \\resumeItemListEnd\n`;
      }
    });
    latex += `\\resumeSubHeadingListEnd\n\n`;
  }

  // Skills
  if (skills && skills.length > 0) {
    latex += `\\section{Technical Skills}\n`;
    latex += `\\begin{itemize}[leftmargin=0in, label={}]\n`;
    latex += `    \\small{\\item{\n`;
    skills.forEach(skill => {
      if (skill.category && skill.items) {
        latex += `     \\textbf{${escapeLatex(skill.category)}}{: ${escapeLatex(skill.items.join(", "))}} \\\\\n`;
      }
    });
    latex += `    }}\n`;
    latex += `\\end{itemize}\n\n`;
  }

  // Education
  if (education && education.length > 0) {
    latex += `\\section{Education}\n`;
    latex += `\\resumeSubHeadingListStart\n`;
    education.forEach(edu => {
      let degreeLine = escapeLatex(edu.degree);
      if (edu.gpa) {
        degreeLine += ` -- GPA: ${escapeLatex(edu.gpa)}`;
      }
      latex += `  \\resumeSubheading\n`;
      latex += `    {${escapeLatex(edu.institution)}}{${escapeLatex(edu.dateRange)}}\n`;
      latex += `    {${degreeLine}}{${escapeLatex(edu.location)}}\n`;
    });
    latex += `\\resumeSubHeadingListEnd\n\n`;
  }

  // Certifications
  if (certifications && certifications.length > 0) {
    latex += `\\section{Certifications}\n`;
    latex += `\\begin{itemize}[leftmargin=0in, label={}]\n`;
    latex += `    \\small{\\item{\n`;
    // Join all certs with a pipe on a single line, as requested in image
    const certStrings = certifications.map(cert => {
      return `${escapeLatex(cert.name)} -- ${escapeLatex(cert.issuer)} (${escapeLatex(cert.date)})`;
    });
    latex += `     ${certStrings.join(" $|$ ")}\n`;
    latex += `    }}\n`;
    latex += `\\end{itemize}\n\n`;
  }

  latex += `\\end{document}\n`;
  return latex;
}

module.exports = { generateLatexFromData };
