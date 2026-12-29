import {
  AnnouncementItem,
  CompilerLanguage,
  MediaResourceItem,
  NoticeItem,
  TrackName,
} from '../types';

export const DEFAULT_ANNOUNCEMENT: AnnouncementItem = {
  id: 'welcome-banner',
  message: 'PROPORIX Updates · Free courses and practice labs are now available.',
  active: true,
};

export const INITIAL_NOTICES: NoticeItem[] = [
  {
    id: 'free-academy-launch',
    title: 'All 28 Foundation & Applied Courses Open for Free',
    category: 'New Course',
    date: '2026-12-15',
    description:
      'Every course across Programming, Artificial Intelligence, Hardware & Electronics, Robotics & Automation, and Cloud & Data is free by default with structured chapters, quizzes, and printable completion certificates.',
    important: true,
    published: true,
  },
  {
    id: 'multilingual-learning',
    title: 'English, Bengali, and Hindi Interface Now Available',
    category: 'Platform Update',
    date: '2026-12-18',
    description:
      'Switch languages anytime using the EN / বাংলা / हिन्दी selector in the header. Your preference is remembered across visits, and the PROPORIX AI Tutor responds in your selected language.',
    important: false,
    published: true,
  },
  {
    id: 'compiler-lab-release',
    title: '8-Language Online Compiler Practice Workspace',
    category: 'Lab Release',
    date: '2026-12-20',
    description:
      'Practice Python, C++, C, JavaScript, TypeScript, Java, SQL, and HTML/CSS directly inside PROPORIX. HTML/CSS, JavaScript, TypeScript, and SQL run live in the browser; compiled languages support optional external execution endpoints.',
    important: false,
    published: true,
  },
  {
    id: 'hardware-guide-expansion',
    title: 'Hardware Encyclopedia Updated With Manufacturing Guides',
    category: 'Lab Release',
    date: '2026-12-21',
    description:
      'All 13 core hardware component guides now include specification tables, manufacturing overviews, beginner wiring notes, and direct links to related courses.',
    important: false,
    published: true,
  },
];

export const INITIAL_LIBRARY_ITEMS: MediaResourceItem[] = [
  {
    id: 'res-python-cheatsheet',
    title: 'Python 3 Core Syntax & Patterns Guide',
    type: 'PDF Notes',
    track: 'Programming',
    description: 'Concise reference covering variables, loops, comprehensions, dictionaries, file handling, and debugging checklists.',
    downloadUrl: '',
    durationOrSize: '4 pages · Guide',
    previewContent: `PYTHON 3 QUICK REFERENCE\n\n1. Collections\n   list:  items = [1, 2, 3]\n   dict:  user = {"name": "Amina", "track": "AI"}\n   set:   unique = {"py", "sql"}\n\n2. Functions\n   def calculate_avg(nums):\n       return sum(nums) / len(nums) if nums else 0\n\n3. Safe File Reading\n   with open("notes.txt", "r", encoding="utf-8") as f:\n       lines = f.readlines()`,
  },
  {
    id: 'res-sql-joins-diagram',
    title: 'Relational SQL Joins Visual Reference',
    type: 'Diagram',
    track: 'Cloud & Data',
    description: 'Clear comparison of INNER JOIN, LEFT JOIN, RIGHT JOIN, and GROUP BY aggregation flow.',
    downloadUrl: '',
    durationOrSize: 'Diagram · SQL',
    previewContent: `SQL JOIN DECISION FLOW\n\nINNER JOIN -> Returns only rows where keys match in BOTH tables.\nLEFT JOIN  -> Returns ALL rows from left table + matching right columns (or NULL).\nGROUP BY   -> Collapses rows sharing identical key values for COUNT/SUM/AVG.\nHAVING     -> Filters aggregated groups AFTER GROUP BY runs.`,
  },
  {
    id: 'res-arduino-pinout',
    title: 'Arduino Uno Pinout & Resistor Reference',
    type: 'Study Guide',
    track: 'Hardware & Electronics',
    description: 'Quick-check wiring guide showing 5V power limits, PWM-capable pins, analog inputs, and LED resistor sizing.',
    downloadUrl: '',
    durationOrSize: '6 pages · Guide',
    previewContent: `ARDUINO UNO SAFETY CHECKLIST\n\n- Operating Voltage: 5 V logic\n- Recommended current per GPIO: <= 20 mA\n- PWM Pins: D3, D5, D6, D9, D10, D11\n- Analog Inputs: A0 through A5 (10-bit, 0–1023)\n- Standard 5mm LED Resistor on 5V: 220Ω to 330Ω`,
  },
  {
    id: 'res-ml-pipeline-notes',
    title: 'Machine Learning Evaluation Checklist',
    type: 'PDF Notes',
    track: 'Artificial Intelligence',
    description: 'Structured review sheet for preventing data leakage, reading confusion matrices, and choosing error metrics.',
    downloadUrl: '',
    durationOrSize: '5 pages · Notes',
    previewContent: `ML EVALUATION CHECKLIST\n\n1. Split raw data BEFORE scaling or feature imputation.\n2. Track a simple baseline model before adding complexity.\n3. Regression metrics: MAE, RMSE, R².\n4. Classification metrics: Precision, Recall, F1 (not accuracy alone on imbalanced data).`,
  },
  {
    id: 'res-robotics-loop-video',
    title: 'Sense–Plan–Act Control Loop Walkthrough',
    type: 'Video Lesson',
    track: 'Robotics & Automation',
    description: 'Annotated lesson outline explaining closed-loop sensor feedback, PWM motor speed, and safe power separation.',
    downloadUrl: '',
    durationOrSize: '18 min outline',
    previewContent: `LESSON OUTLINE — 18 MIN\n\n00:00  What separates automation from feedback robotics\n04:30  Reading ultrasonic echoes cleanly\n09:15  Applying hysteresis bands to prevent jitter\n14:00  Separating logic 5V and actuator power rails`,
  },
  {
    id: 'res-cloud-architecture-img',
    title: 'Modern Full-Stack Cloud Diagram',
    type: 'Image',
    track: 'Cloud & Data',
    description: 'Architectural overview linking CDN frontends, stateless API servers, managed databases, and IAM security boundaries.',
    downloadUrl: '/src/assets/images/track_cloud_data_1798018377771.jpg',
    durationOrSize: 'High-res visual',
  },
];

export const PRACTICAL_PROJECTS: {
  id: string;
  title: string;
  track: TrackName;
  level: string;
  description: string;
  courseId: string;
}[] = [
  {
    id: 'proj-python-planner',
    title: 'Python Study Planner',
    track: 'Programming',
    level: 'Beginner',
    description: 'Command-line planner tracking topics, session minutes, and completion checkpoints.',
    courseId: 'python-fundamentals',
  },
  {
    id: 'proj-portfolio',
    title: 'Personal Portfolio Website',
    track: 'Programming',
    level: 'Beginner',
    description: 'Accessible, responsive portfolio layout built with semantic HTML, Grid, and clean typography.',
    courseId: 'html-css',
  },
  {
    id: 'proj-weather-dashboard',
    title: 'Weather Sensor Dashboard',
    track: 'Hardware & Electronics',
    level: 'Intermediate',
    description: 'ESP32 node streaming JSON temperature and humidity readings to a visual panel.',
    courseId: 'esp32-iot-basics',
  },
  {
    id: 'proj-arduino-led',
    title: 'Arduino LED Project',
    track: 'Hardware & Electronics',
    level: 'Beginner',
    description: 'Multi-pattern LED controller with button debouncing and safe resistor calculations.',
    courseId: 'arduino-fundamentals',
  },
  {
    id: 'proj-image-classifier',
    title: 'Image Classification Demo',
    track: 'Artificial Intelligence',
    level: 'Intermediate',
    description: 'Structured pixel preprocessing and evaluation pipeline measuring top-k predictions.',
    courseId: 'computer-vision-basics',
  },
  {
    id: 'proj-data-dashboard',
    title: 'Data Analysis Dashboard',
    track: 'Cloud & Data',
    level: 'Beginner',
    description: 'Clean exploratory metrics report comparing completion rates and cohort trends.',
    courseId: 'data-analytics',
  },
];

export const LEARNING_ROADMAP = [
  {
    stage: '01',
    title: 'Foundations & Logic',
    description: 'Build clear mental models in programming syntax, basic electronics, and analytical thinking.',
  },
  {
    stage: '02',
    title: 'Practical Skills',
    description: 'Apply concepts daily using the Online Compiler, Hardware Encyclopedia, and chapter exercises.',
  },
  {
    stage: '03',
    title: 'Applied AI & Engineering',
    description: 'Connect software APIs, data queries, AI workflows, and real microcontroller sensors.',
  },
  {
    stage: '04',
    title: 'Projects & Completion',
    description: 'Pass knowledge checks, finish guided builds, and earn printable PROPORIX completion certificates.',
  },
];

export const EXAMPLE_MILESTONES = [
  {
    label: 'Example Journey · Software Track',
    title: 'From first script to responsive web app',
    steps: 'Python Fundamentals → HTML & CSS → JavaScript Fundamentals → Personal Portfolio Website',
    outcome: 'Illustrative pathway showing how beginner web skills build toward a complete portfolio.',
  },
  {
    label: 'Example Journey · Hardware & IoT',
    title: 'From breadboard circuits to connected sensors',
    steps: 'Electronics Fundamentals → Arduino Fundamentals → ESP32 & IoT Basics → Weather Sensor Dashboard',
    outcome: 'Illustrative pathway combining safe circuit basics with wireless sensor telemetry.',
  },
  {
    label: 'Example Journey · AI & Data',
    title: 'From clean queries to applied AI tools',
    steps: 'SQL Fundamentals → Data Analytics → AI Fundamentals → Prompt Engineering',
    outcome: 'Illustrative pathway linking reliable data literacy with modern AI workflow design.',
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    title: 'Free Learning Access',
    description: 'All core courses, chapters, quizzes, and hardware guides are free by default worldwide.',
  },
  {
    title: 'Practical Lessons',
    description: 'Short, focused chapters emphasize real code, accurate specifications, and hands-on exercises.',
  },
  {
    title: 'Interactive Coding Labs',
    description: 'Practice across 8 programming languages with live HTML/CSS preview and SQL query exploration.',
  },
  {
    title: 'AI Learning Support',
    description: 'Ask the PROPORIX AI Tutor questions in English, Bengali, or Hindi whenever you get stuck.',
  },
  {
    title: 'Flexible Study',
    description: 'Learn at your own pace from desktop, tablet, or mobile with saved progress and bookmarks.',
  },
  {
    title: 'Project-Based Learning',
    description: 'Every course concludes with a structured build plan turning theory into tangible work.',
  },
];

export const HELP_DESK_FAQS = [
  {
    question: 'Are PROPORIX courses completely free?',
    answer: 'Yes. All 28 academy courses, chapter lessons, quizzes, hardware component guides, and study library outlines are free by default.',
  },
  {
    question: 'How do I earn a completion certificate?',
    answer: 'Open any course detail page, mark all four chapter lessons complete, and pass the knowledge check quiz with a score of 60% or higher to unlock your printable certificate.',
  },
  {
    question: 'Which languages run directly inside the browser compiler?',
    answer: 'HTML/CSS (live preview), JavaScript, TypeScript, and SQL run immediately in the browser. Python, C, C++, and Java use a configurable external execution provider (CODE_EXEC_PROVIDER_URL).',
  },
  {
    question: 'Do I need an account to explore PROPORIX?',
    answer: 'No. Visitors can explore every course, guide, and lab immediately in local demo mode. Sign in with Google on the Dashboard page to sync your progress across devices and track support tickets.',
  },
  {
    question: 'How do I switch between English, Bengali, and Hindi?',
    answer: 'Use the EN, বাংলা, or हिन्दी selector in the top navigation bar. Your selection is saved automatically and also guides the PROPORIX AI Tutor response language.',
  },
];

export const COMPILER_STARTERS: Record<CompilerLanguage, { label: string; mode: 'browser' | 'server'; code: string; sampleInput: string }> = {
  python: {
    label: 'Python',
    mode: 'browser',
    sampleInput: 'PROPORIX Learner',
    code: `# Python 3 runs FREE right in your browser (Pyodide WebAssembly)
name = input("Learner name: ") or "PROPORIX Learner"
tracks = ["Programming", "AI", "Hardware", "Robotics", "Cloud"]

print(f"Welcome, {name}!")
for i, track in enumerate(tracks, start=1):
    print(f"{i}. {track}")`,
  },
  cpp: {
    label: 'C++',
    mode: 'server',
    sampleInput: '',
    code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores{82, 91, 78, 95};
    int total = 0;
    for (int s : scores) total += s;
    std::cout << "Average score: " << static_cast<double>(total) / scores.size() << "\\n";
    return 0;
}`,
  },
  c: {
    label: 'C',
    mode: 'server',
    sampleInput: '',
    code: `#include <stdio.h>

int main(void) {
    int voltage_mv = 5000;
    int resistance_ohm = 220;
    double current_ma = (double)voltage_mv / resistance_ohm;
    printf("LED Current: %.2f mA\\n", current_ma);
    return 0;
}`,
  },
  javascript: {
    label: 'JavaScript',
    mode: 'browser',
    sampleInput: '',
    code: `// Runs live in a sandboxed browser runner
const courses = [
  { title: "Python Fundamentals", track: "Programming", free: true },
  { title: "AI Fundamentals", track: "AI", free: true },
  { title: "Arduino Fundamentals", track: "Hardware", free: true },
];

console.log("Total courses:", courses.length);
courses.forEach((c, i) => {
  console.log(\`\${i + 1}. \${c.title} · \${c.track}\`);
});`,
  },
  typescript: {
    label: 'TypeScript',
    mode: 'browser',
    sampleInput: '',
    code: `interface SkillTrack {
  name: string;
  modules: number;
}

const academyTracks: SkillTrack[] = [
  { name: "Programming", modules: 9 },
  { name: "Artificial Intelligence", modules: 6 },
  { name: "Hardware & Electronics", modules: 5 },
];

const sumModules = academyTracks.reduce((acc, t) => acc + t.modules, 0);
console.log("Summed modules:", sumModules);`,
  },
  java: {
    label: 'Java',
    mode: 'server',
    sampleInput: '',
    code: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> topics = List.of("Loops", "Arrays", "Objects", "APIs");
        for (String t : topics) {
            System.out.println("Topic: " + t);
        }
    }
}`,
  },
  sql: {
    label: 'SQL',
    mode: 'browser',
    sampleInput: '',
    code: `-- Sample in-browser table: courses (id, title, track, difficulty, hours)
SELECT track, COUNT(*) AS total_courses
FROM courses
GROUP BY track
ORDER BY total_courses DESC;`,
  },
  html: {
    label: 'HTML / CSS',
    mode: 'browser',
    sampleInput: '',
    code: `<!doctype html>
<html>
  <head>
    <style>
      body {
        font-family: system-ui, sans-serif;
        margin: 0;
        padding: 28px;
        background: #f8fafc;
        color: #0b1528;
      }
      .card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 24px;
        max-width: 460px;
      }
      .btn {
        display: inline-block;
        margin-top: 12px;
        background: #1d4ed8;
        color: #ffffff;
        padding: 10px 18px;
        border-radius: 8px;
        font-weight: 600;
        text-decoration: none;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <div style="font-size:12px;color:#1d4ed8;font-weight:700;">PROPORIX Live Lab</div>
      <h2 style="margin:8px 0;">Hello from HTML & CSS</h2>
      <p style="color:#475569;line-height:1.6;">Edit this code and press Run (or Ctrl+Enter) to preview instantly.</p>
      <a class="btn" href="#">Start Building</a>
    </div>
  </body>
</html>`,
  },
};

export interface AcademyOwner {
  role: 'Owner' | 'Co-Owner';
  name: string;
  email: string;
  defaultPhotoUrl?: string;
}

export const ACADEMY_OWNERS: AcademyOwner[] = [
  {
    role: 'Owner',
    name: 'Surya Pan',
    email: 'suryapan.sp1729@gmail.com',
    defaultPhotoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-25_at_12.27.19_84c4a49b.jpeg',
  },
  {
    role: 'Co-Owner',
    name: 'Soumadip Das',
    email: 'scientirex@gmail.com',
    defaultPhotoUrl: '/assets/aistudio/image_388f35f3.png',
  },
];
