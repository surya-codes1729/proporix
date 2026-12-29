import { CompilerLanguage, Course, Difficulty, Lesson, QuizQuestion, TrackName } from '../types';

export const TRACKS: TrackName[] = [
  'Programming',
  'Artificial Intelligence',
  'Hardware & Electronics',
  'Robotics & Automation',
  'Cloud & Data',
];

export const TRACK_IMAGES: Record<TrackName, string> = {
  Programming: '/src/assets/images/track_software_ai_1798018379519.jpg',
  'Artificial Intelligence': '/src/assets/images/track_software_ai_1798018379519.jpg',
  'Hardware & Electronics': '/src/assets/images/track_hardware_robotics_1798018379690.jpg',
  'Robotics & Automation': '/src/assets/images/track_hardware_robotics_1798018379690.jpg',
  'Cloud & Data': '/src/assets/images/track_cloud_data_1798018377771.jpg',
};

interface CourseSpec {
  id: string;
  title: string;
  track: TrackName;
  difficulty: Difficulty;
  duration: string;
  description: string;
  accentTone: Course['accentTone'];
  image?: string;
  lang: CompilerLanguage;
  outcomes: [string, string, string];
  lessonTopics: [string, string, string, string];
  sampleCode: string;
  exercise: string;
  projectTitle: string;
  projectSummary: string;
  projectSteps: [string, string, string];
  quiz: [QuizQuestion, QuizQuestion, QuizQuestion];
}

function buildLessons(spec: CourseSpec): Lesson[] {
  const [t1, t2, t3, t4] = spec.lessonTopics;
  return [
    {
      id: `${spec.id}-l1`,
      title: `Chapter 1: ${t1}`,
      duration: '20 min',
      summary: `Establish the mental model and core terminology required to work confidently with ${spec.title}.`,
      content: [
        `${spec.title} sits inside the ${spec.track} track. In this opening chapter, you will map out how ${t1.toLowerCase()} connects theory to real engineering systems.`,
        `Before jumping into syntax or wiring, strong engineers define inputs, transformations, and expected outputs. Take two minutes to sketch the smallest working version of a problem you want to solve using ${t1.toLowerCase()}.`,
        `By the end of this lesson you will recognize the primary building blocks and know how subsequent chapters assemble them into your capstone build: ${spec.projectTitle}.`,
      ],
      exercise: `Write down three real-world systems that rely on ${t1.toLowerCase()} and identify one clear input and one clear output for each system.`,
    },
    {
      id: `${spec.id}-l2`,
      title: `Chapter 2: ${t2}`,
      duration: '25 min',
      summary: `Work through a concrete annotated example showing ${t2.toLowerCase()} in practice.`,
      content: [
        `Now we translate concepts into concrete mechanics. Below is a compact, readable reference snippet illustrating how ${t2.toLowerCase()} is structured in production workflows.`,
        `Read each line slowly, trace how data or control flow moves from top to bottom, and test modifications in the PROPORIX Online Compiler or your local study environment.`,
      ],
      codeExample: {
        language: spec.lang,
        snippet: spec.sampleCode,
      },
      exercise: spec.exercise,
    },
    {
      id: `${spec.id}-l3`,
      title: `Chapter 3: ${t3}`,
      duration: '30 min',
      summary: `Explore common patterns, trade-offs, and debugging habits when applying ${t3.toLowerCase()}.`,
      content: [
        `Real-world engineering rarely works perfectly on the first run. When implementing ${t3.toLowerCase()}, isolate variables, verify assumptions one step at a time, and keep small reproducible test cases.`,
        `Compare at least two valid designs: prioritize clarity first, measure where bottlenecks appear, and only optimize after your baseline behaves predictably.`,
      ],
      exercise: `Identify two mistakes beginners often make with ${t3.toLowerCase()} and write a one-line verification check that catches each issue early.`,
    },
    {
      id: `${spec.id}-l4`,
      title: `Chapter 4: ${t4}`,
      duration: '35 min',
      summary: `Combine your skills into a structured engineering workflow ready for the practical project.`,
      content: [
        `In this final chapter, you integrate ${t1.toLowerCase()}, ${t2.toLowerCase()}, and ${t3.toLowerCase()} to prepare for ${spec.projectTitle}.`,
        `Document your setup, expected behavior, and test cases clearly so another learner could reproduce your result without guessing. After marking all lessons complete and passing the knowledge check, your completion certificate unlocks automatically.`,
      ],
      exercise: `Outline your build checklist for "${spec.projectTitle}" with three measurable acceptance checks.`,
    },
  ];
}

function createCourse(spec: CourseSpec): Course {
  return {
    id: spec.id,
    title: spec.title,
    track: spec.track,
    difficulty: spec.difficulty,
    duration: spec.duration,
    description: spec.description,
    accentTone: spec.accentTone,
    image: spec.image,
    outcomes: spec.outcomes,
    lessons: buildLessons(spec),
    quiz: spec.quiz,
    project: {
      title: spec.projectTitle,
      summary: spec.projectSummary,
      steps: spec.projectSteps,
    },
    published: true,
  };
}

const COURSE_SPECS: CourseSpec[] = [
  // ---- PROGRAMMING (9) ----
  {
    id: 'python-fundamentals',
    title: 'Python Fundamentals',
    track: 'Programming',
    difficulty: 'Beginner',
    duration: '6 hrs',
    description: 'Master variables, control flow, functions, collections, and clean problem solving using modern Python 3.',
    accentTone: 'blue',
    image: '/src/assets/images/track_software_ai_1798018379519.jpg',
    lang: 'python',
    outcomes: [
      'Write clean Python scripts using variables, loops, and conditionals',
      'Organize logic into reusable functions and modular files',
      'Work confidently with lists, dictionaries, and text files',
    ],
    lessonTopics: ['Python Mental Model & Types', 'Conditions, Loops & Functions', 'Collections & Data Structures', 'Problem Solving & File I/O'],
    sampleCode: `study_sessions = [
    {"topic": "Functions", "minutes": 45},
    {"topic": "Dictionaries", "minutes": 30},
    {"topic": "File I/O", "minutes": 50},
]

total = sum(item["minutes"] for item in study_sessions)
print(f"Total study time: {total} minutes")`,
    exercise: 'Add a fourth session to the list and print only the topics where minutes >= 40.',
    projectTitle: 'Python Study Planner',
    projectSummary: 'Build a command-line planner that tracks weekly topics, study minutes, and completion status.',
    projectSteps: ['Define a dictionary schema for study tasks', 'Add functions to insert and summarize hours', 'Save and reload tasks cleanly'],
    quiz: [
      { id: 'py-q1', question: 'Which Python data structure stores key-value pairs?', options: ['List', 'Tuple', 'Dictionary', 'Set'], correctIndex: 2, explanation: 'Dictionaries map unique keys directly to values for fast lookup.' },
      { id: 'py-q2', question: 'Which keyword defines a reusable function in Python?', options: ['func', 'def', 'fn', 'lambdaDef'], correctIndex: 1, explanation: 'Functions in Python are declared with the def keyword.' },
      { id: 'py-q3', question: 'What does len([10, 20, 30]) return?', options: ['2', '3', '30', '60'], correctIndex: 1, explanation: 'len() returns the count of elements in the sequence, which is 3.' },
    ],
  },
  {
    id: 'c-programming',
    title: 'C Programming',
    track: 'Programming',
    difficulty: 'Beginner',
    duration: '8 hrs',
    description: 'Understand memory, pointers, structs, and deterministic low-level execution powering operating systems and microcontrollers.',
    accentTone: 'navy',
    lang: 'c',
    outcomes: [
      'Compile and trace C programs from main() through helper functions',
      'Use arrays, strings, and pointers safely with clear bounds checks',
      'Model structured records with structs and enums',
    ],
    lessonTopics: ['Compilation & Memory Layout', 'Pointers & Address Arithmetic', 'Arrays, Strings & Bounds', 'Structs & Modular Headers'],
    sampleCode: `#include <stdio.h>

int sum_array(const int *arr, int len) {
    int total = 0;
    for (int i = 0; i < len; i++) {
        total += arr[i];
    }
    return total;
}

int main(void) {
    int scores[] = {78, 84, 92};
    printf("Total: %d\\n", sum_array(scores, 3));
    return 0;
}`,
    exercise: 'Write a companion function avg_array that returns the floating-point mean score.',
    projectTitle: 'Student Grade Ledger in C',
    projectSummary: 'Create a lightweight CLI utility that stores scores in structs and prints summary statistics.',
    projectSteps: ['Define a struct for student records', 'Implement input validation for score ranges', 'Compute min, max, and mean without overflow'],
    quiz: [
      { id: 'c-q1', question: 'What does the & operator produce before a variable in C?', options: ['Logical AND', 'Memory address of the variable', 'Dereferenced value', 'Bitwise XOR'], correctIndex: 1, explanation: 'Unary & evaluates to the memory address of its operand.' },
      { id: 'c-q2', question: 'Which header declares printf()?', options: ['<stdlib.h>', '<stdio.h>', '<math.h>', '<string.h>'], correctIndex: 1, explanation: 'Standard I/O routines like printf live in <stdio.h>.' },
      { id: 'c-q3', question: 'Strings in C are terminated by which character?', options: ['\\n', '\\t', '\\0', 'EOF'], correctIndex: 2, explanation: 'C strings are null-terminated character arrays ending with \\0.' },
    ],
  },
  {
    id: 'cpp-programming',
    title: 'C++ Programming',
    track: 'Programming',
    difficulty: 'Intermediate',
    duration: '9 hrs',
    description: 'Build fast, type-safe applications with modern C++ classes, STL containers, references, and algorithmic thinking.',
    accentTone: 'indigo',
    lang: 'cpp',
    outcomes: [
      'Apply modern C++ features including vectors, references, and RAII',
      'Design clean classes with well-scoped encapsulation',
      'Solve algorithmic problems efficiently with standard library tools',
    ],
    lessonTopics: ['Modern C++ Foundations', 'STL Vectors, Maps & Algorithms', 'Classes & Object Lifetimes', 'Performance & Resource Safety'],
    sampleCode: `#include <iostream>
#include <vector>
#include <numeric>

int main() {
    std::vector<int> readings{22, 24, 23, 25};
    int sum = std::accumulate(readings.begin(), readings.end(), 0);
    std::cout << "Average: " << static_cast<double>(sum) / readings.size() << "\\n";
    return 0;
}`,
    exercise: 'Use std::max_element from <algorithm> to print the highest temperature reading.',
    projectTitle: 'Sensor Buffer Simulator',
    projectSummary: 'Implement a fixed-capacity ring buffer class in modern C++ for streaming sensor values.',
    projectSteps: ['Design push and read methods using std::vector', 'Handle wrap-around indices safely', 'Compute rolling average across recent samples'],
    quiz: [
      { id: 'cpp-q1', question: 'Which STL container offers contiguous dynamic storage?', options: ['std::list', 'std::vector', 'std::set', 'std::map'], correctIndex: 1, explanation: 'std::vector stores elements contiguously and resizes dynamically.' },
      { id: 'cpp-q2', question: 'What does RAII primarily manage?', options: ['Network routing', 'Automatic resource cleanup tied to object lifetime', 'CSS layout', 'Database indexing'], correctIndex: 1, explanation: 'RAII binds resource ownership to constructors and destructors.' },
      { id: 'cpp-q3', question: 'Passing large objects by const reference avoids what?', options: ['Compilation', 'Unnecessary copies', 'Type checking', 'Destructors'], correctIndex: 1, explanation: 'const T& avoids copying while guaranteeing the callee cannot mutate the object.' },
    ],
  },
  {
    id: 'javascript-fundamentals',
    title: 'JavaScript Fundamentals',
    track: 'Programming',
    difficulty: 'Beginner',
    duration: '6 hrs',
    description: 'Master ES6+ syntax, DOM manipulation, events, asynchronous promises, and interactive web logic.',
    accentTone: 'blue',
    lang: 'javascript',
    outcomes: [
      'Use modern let/const, arrow functions, destructuring, and array methods',
      'Update web page state cleanly in response to user events',
      'Handle asynchronous API requests with async/await and error handling',
    ],
    lessonTopics: ['Values, Scope & Closures', 'Arrays, Objects & Transforms', 'DOM Events & State Updates', 'Async/Await & Fetch API'],
    sampleCode: `const tracks = [
  { name: "Programming", courses: 9 },
  { name: "AI", courses: 6 },
  { name: "Hardware", courses: 5 },
];

const total = tracks.reduce((sum, item) => sum + item.courses, 0);
console.log("Courses shown:", total);`,
    exercise: 'Filter the tracks array to only items with 6 or more courses and log their names.',
    projectTitle: 'Interactive Study Timer & Task App',
    projectSummary: 'Build a browser-based Pomodoro study tracker with persistent localStorage state.',
    projectSteps: ['Build start/pause/reset timer controls', 'Store completed sessions in localStorage', 'Display daily focus totals'],
    quiz: [
      { id: 'js-q1', question: 'Which array method creates a new array by transforming every element?', options: ['forEach', 'map', 'push', 'splice'], correctIndex: 1, explanation: 'map() returns a new array of the same length with transformed items.' },
      { id: 'js-q2', question: 'What keyword pauses execution inside an async function until a Promise settles?', options: ['yield', 'wait', 'await', 'defer'], correctIndex: 2, explanation: 'await suspends an async function until the Promise resolves or rejects.' },
      { id: 'js-q3', question: 'Which comparison checks both value and type strictly?', options: ['==', '===', '!=', '='], correctIndex: 1, explanation: 'Strict equality (===) checks type and value without implicit coercion.' },
    ],
  },
  {
    id: 'typescript-development',
    title: 'TypeScript Development',
    track: 'Programming',
    difficulty: 'Intermediate',
    duration: '6 hrs',
    description: 'Eliminate whole classes of runtime bugs using interfaces, union types, generics, and strict compiler checks.',
    accentTone: 'blue',
    lang: 'typescript',
    outcomes: [
      'Model domain data precisely with interfaces and discriminated unions',
      'Write reusable generic helpers without losing type inference',
      'Configure strict TypeScript checks in real frontend and backend projects',
    ],
    lessonTopics: ['Type Inference & Annotations', 'Interfaces & Union Types', 'Generics & Utility Types', 'Strict API Contract Safety'],
    sampleCode: `interface CourseSummary {
  id: string;
  title: string;
  free: boolean;
}

function formatCourse(course: CourseSummary): string {
  return \`\${course.title} (\${course.free ? "Free" : "Paid"})\`;
}

console.log(formatCourse({ id: "ts-1", title: "TypeScript Development", free: true }));`,
    exercise: 'Add a difficulty union type ("Beginner" | "Intermediate" | "Advanced") to CourseSummary.',
    projectTitle: 'Typed Course Filter Engine',
    projectSummary: 'Create a reusable, strictly typed search and filter module for educational catalogs.',
    projectSteps: ['Define domain interfaces and filter predicates', 'Implement generic pagination helpers', 'Write boundary validation tests'],
    quiz: [
      { id: 'ts-q1', question: 'Which type represents a value whose type must be narrowed before use?', options: ['any', 'unknown', 'never', 'void'], correctIndex: 1, explanation: 'unknown forces type narrowing before property access or calls.' },
      { id: 'ts-q2', question: 'What does Partial<T> do?', options: ['Removes keys from T', 'Makes all properties of T optional', 'Makes all properties readonly', 'Converts T to an array'], correctIndex: 1, explanation: 'Partial<T> marks every property in T as optional.' },
      { id: 'ts-q3', question: 'TypeScript types exist primarily at which stage?', options: ['Browser runtime', 'Compile / type-check time', 'DNS lookup', 'Database execution'], correctIndex: 1, explanation: 'Types are checked during compilation and erased in emitted JavaScript.' },
    ],
  },
  {
    id: 'java-programming',
    title: 'Java Programming',
    track: 'Programming',
    difficulty: 'Beginner',
    duration: '8 hrs',
    description: 'Learn object-oriented design, collections, exception handling, and robust cross-platform backend concepts in Java.',
    accentTone: 'navy',
    lang: 'java',
    outcomes: [
      'Design classes, interfaces, and inheritance hierarchies cleanly',
      'Use ArrayList, HashMap, and streams for data manipulation',
      'Handle checked and unchecked exceptions predictably',
    ],
    lessonTopics: ['JVM & Class Structure', 'OOP Principles in Practice', 'Java Collections Framework', 'Exceptions & Modular Design'],
    sampleCode: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> labs = List.of("Python", "Hardware", "Cloud");
        for (String lab : labs) {
            System.out.println("PROPORIX Lab: " + lab);
        }
    }
}`,
    exercise: 'Store each lab name alongside its course count using a HashMap<String, Integer>.',
    projectTitle: 'Library Checkout Manager',
    projectSummary: 'Develop an object-oriented console system to track books, borrowers, and due dates.',
    projectSteps: ['Model Book, Member, and Loan classes', 'Validate availability before checkout', 'Print overdue summaries'],
    quiz: [
      { id: 'java-q1', question: 'Which keyword lets a class adopt an interface contract?', options: ['extends', 'implements', 'inherits', 'uses'], correctIndex: 1, explanation: 'Classes implement interfaces using the implements keyword.' },
      { id: 'java-q2', question: 'What executes compiled Java bytecode?', options: ['HTML parser', 'JVM', 'CSS engine', 'SQL planner'], correctIndex: 1, explanation: 'The Java Virtual Machine (JVM) runs compiled .class bytecode.' },
      { id: 'java-q3', question: 'Which collection guarantees unique keys?', options: ['ArrayList', 'HashMap', 'LinkedList', 'Vector'], correctIndex: 1, explanation: 'HashMap maps unique keys to associated values.' },
    ],
  },
  {
    id: 'sql-fundamentals',
    title: 'SQL Fundamentals',
    track: 'Programming',
    difficulty: 'Beginner',
    duration: '5 hrs',
    description: 'Query, filter, aggregate, and join relational tables to extract trustworthy answers from structured databases.',
    accentTone: 'teal',
    lang: 'sql',
    outcomes: [
      'Write accurate SELECT, WHERE, ORDER BY, and LIMIT queries',
      'Summarize datasets with GROUP BY, COUNT, AVG, and HAVING',
      'Combine normalized tables cleanly using INNER and LEFT JOIN',
    ],
    lessonTopics: ['Tables, Rows & Keys', 'Filtering & Sorting Data', 'Aggregations & Grouping', 'Joins & Subqueries'],
    sampleCode: `SELECT track, COUNT(*) AS course_count
FROM courses
GROUP BY track
ORDER BY course_count DESC;`,
    exercise: 'Write a query listing only Beginner courses sorted alphabetically by title.',
    projectTitle: 'Academy Enrollment Analytics Queries',
    projectSummary: 'Author a reusable set of analytical SQL queries answering curriculum engagement questions.',
    projectSteps: ['Inspect normalized schema keys', 'Write grouped aggregation reports', 'Join enrollment and completion tables'],
    quiz: [
      { id: 'sql-q1', question: 'Which clause filters grouped aggregate rows?', options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], correctIndex: 1, explanation: 'HAVING filters groups created by GROUP BY, whereas WHERE filters individual rows first.' },
      { id: 'sql-q2', question: 'Which join keeps all rows from the left table even without a match?', options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'NATURAL DROP'], correctIndex: 1, explanation: 'LEFT JOIN preserves all rows from the left table and fills unmatched right columns with NULL.' },
      { id: 'sql-q3', question: 'What uniquely identifies each row in a relational table?', options: ['Foreign label', 'Primary key', 'Index alias', 'View name'], correctIndex: 1, explanation: 'A primary key uniquely and non-null identifies each record.' },
    ],
  },
  {
    id: 'html-css',
    title: 'HTML & CSS',
    track: 'Programming',
    difficulty: 'Beginner',
    duration: '5 hrs',
    description: 'Craft accessible semantic markup, responsive Flexbox and Grid layouts, and crisp modern visual hierarchy.',
    accentTone: 'blue',
    lang: 'html',
    outcomes: [
      'Structure accessible pages with semantic HTML5 landmarks',
      'Lay out responsive interfaces with Flexbox and CSS Grid',
      'Apply typography, contrast, and spacing scales cleanly',
    ],
    lessonTopics: ['Semantic HTML Structure', 'Box Model & Typography', 'Flexbox & CSS Grid Systems', 'Responsive Breakpoints & Accessibility'],
    sampleCode: `<section style="font-family: sans-serif; padding: 24px; background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0;">
  <h2 style="color: #0b1528; margin: 0 0 8px;">PROPORIX Web Studio</h2>
  <p style="color: #475569; margin: 0;">Semantic HTML and crisp layout tokens create fast, accessible interfaces.</p>
</section>`,
    exercise: 'Add a responsive two-column grid below the heading using display: grid.',
    projectTitle: 'Personal Portfolio Website',
    projectSummary: 'Design and launch a responsive single-page portfolio highlighting skills, projects, and contact details.',
    projectSteps: ['Structure header, projects, about, and footer landmarks', 'Style mobile and desktop breakpoints', 'Verify contrast and keyboard focus states'],
    quiz: [
      { id: 'hc-q1', question: 'Which HTML element provides the primary page navigation landmark?', options: ['<div>', '<nav>', '<span>', '<section>'], correctIndex: 1, explanation: '<nav> communicates primary navigation semantics to browsers and assistive tech.' },
      { id: 'hc-q2', question: 'Which CSS layout system excels at two-dimensional rows and columns?', options: ['Float', 'CSS Grid', 'Inline block', 'Position static'], correctIndex: 1, explanation: 'CSS Grid natively controls both rows and columns simultaneously.' },
      { id: 'hc-q3', question: 'Which attribute provides descriptive text for screen readers when an image loads or fails?', options: ['title', 'alt', 'srcset', 'rel'], correctIndex: 1, explanation: 'The alt attribute supplies accessible text alternatives for images.' },
    ],
  },
  {
    id: 'full-stack-web-development',
    title: 'Full Stack Web Development',
    track: 'Programming',
    difficulty: 'Advanced',
    duration: '14 hrs',
    description: 'Connect responsive React frontends to REST APIs, database persistence, authentication, and deployment workflows.',
    accentTone: 'navy',
    lang: 'typescript',
    outcomes: [
      'Architect modular frontend views backed by typed API contracts',
      'Implement server-side validation, error handling, and secure auth checks',
      'Ship resilient full-stack applications with clean build pipelines',
    ],
    lessonTopics: ['Frontend State & Routing', 'REST APIs & Server Validation', 'Auth, Roles & Persistence', 'Testing & Production Builds'],
    sampleCode: `interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

const sample: ApiResponse<string[]> = {
  ok: true,
  data: ["Frontend", "API", "Database"],
};
console.log(sample);`,
    exercise: 'Write a type guard function isSuccess that narrows ApiResponse<T> when ok === true.',
    projectTitle: 'Course Bookmarking Full-Stack App',
    projectSummary: 'Build a complete client-server app with authenticated user bookmarks and filtered search.',
    projectSteps: ['Design database schema and API routes', 'Implement auth-protected mutations', 'Deploy frontend and server bundle'],
    quiz: [
      { id: 'fs-q1', question: 'Where should secret API keys always remain?', options: ['In client React state', 'In server-side environment variables', 'In localStorage', 'In URL query strings'], correctIndex: 1, explanation: 'Private credentials must remain strictly on the server side.' },
      { id: 'fs-q2', question: 'Which HTTP status code indicates a newly created resource?', options: ['200', '201', '404', '500'], correctIndex: 1, explanation: '201 Created confirms the server successfully created a new resource.' },
      { id: 'fs-q3', question: 'Why should servers validate client inputs even when forms validate in the browser?', options: ['To slow requests down', 'Because client-side checks can be bypassed', 'To change fonts', 'To disable caching'], correctIndex: 1, explanation: 'Server validation enforces integrity regardless of how the request was sent.' },
    ],
  },

  // ---- ARTIFICIAL INTELLIGENCE (6) ----
  {
    id: 'ai-fundamentals',
    title: 'AI Fundamentals',
    track: 'Artificial Intelligence',
    difficulty: 'Beginner',
    duration: '5 hrs',
    description: 'Build an intuitive foundation covering modern AI capabilities, data pipelines, evaluation, and responsible design.',
    accentTone: 'indigo',
    image: '/src/assets/images/track_software_ai_1798018379519.jpg',
    lang: 'python',
    outcomes: [
      'Distinguish rules-based software, machine learning, and generative AI',
      'Recognize data quality, bias, and evaluation fundamentals',
      'Identify practical problems well-suited for AI assistance',
    ],
    lessonTopics: ['What Artificial Intelligence Really Is', 'Data, Features & Training Signals', 'Evaluating Accuracy & Failures', 'Responsible & Human-Centered AI'],
    sampleCode: `def rule_based_priority(score, urgent):
    if urgent or score >= 85:
        return "High Priority"
    return "Standard"

print(rule_based_priority(72, True))`,
    exercise: 'List two tasks better solved by explicit rules and two tasks better solved by machine learning.',
    projectTitle: 'AI Use-Case Evaluation Brief',
    projectSummary: 'Assess a real workflow and propose an appropriate AI solution with risks and success metrics.',
    projectSteps: ['Document input data and edge cases', 'Define human review checkpoints', 'Select objective evaluation criteria'],
    quiz: [
      { id: 'ai-q1', question: 'Which approach learns patterns directly from labeled or unlabeled examples?', options: ['Static lookup table', 'Machine learning', 'Hardcoded switch block', 'CSS selector'], correctIndex: 1, explanation: 'Machine learning derives predictive behavior from data rather than explicit rules alone.' },
      { id: 'ai-q2', question: 'Why is a held-out test set important?', options: ['To decorate reports', 'To measure generalization on unseen data', 'To speed up CSS', 'To store passwords'], correctIndex: 1, explanation: 'Evaluating on unseen data checks whether the model generalized beyond memorization.' },
      { id: 'ai-q3', question: 'What is a key risk when training data is unrepresentative?', options: ['Faster downloads', 'Biased or uneven performance', 'Smaller fonts', 'Lower screen brightness'], correctIndex: 1, explanation: 'Skewed datasets often cause models to perform poorly on underrepresented groups or cases.' },
    ],
  },
  {
    id: 'machine-learning-basics',
    title: 'Machine Learning Basics',
    track: 'Artificial Intelligence',
    difficulty: 'Intermediate',
    duration: '8 hrs',
    description: 'Understand regression, classification, train/test splits, overfitting, and core evaluation metrics.',
    accentTone: 'indigo',
    lang: 'python',
    outcomes: [
      'Prepare clean feature matrices and avoid data leakage',
      'Compare regression and classification models on real metrics',
      'Diagnose underfitting versus overfitting systematically',
    ],
    lessonTopics: ['Supervised vs Unsupervised Learning', 'Linear Models & Decision Boundaries', 'Overfitting & Cross-Validation', 'Precision, Recall & Error Analysis'],
    sampleCode: `def mean_absolute_error(actual, predicted):
    errors = [abs(a - p) for a, p in zip(actual, predicted)]
    return sum(errors) / len(errors)

print("MAE:", mean_absolute_error([10, 12, 15], [11, 11, 14]))`,
    exercise: 'Implement a squared_error helper and compare how it penalizes a large outlier error.',
    projectTitle: 'Study Outcome Predictor Baseline',
    projectSummary: 'Build a transparent baseline model predicting quiz readiness from weekly practice hours.',
    projectSteps: ['Split dataset into train and validation sets', 'Compute MAE and error residuals', 'Document limitations clearly'],
    quiz: [
      { id: 'ml-q1', question: 'What happens when a model memorizes training noise and fails on new examples?', options: ['Underfitting', 'Overfitting', 'Normalization', 'Tokenization'], correctIndex: 1, explanation: 'Overfitting occurs when a model captures training-set noise instead of true patterns.' },
      { id: 'ml-q2', question: 'Predicting a continuous number like house price is called what?', options: ['Classification', 'Regression', 'Clustering', 'Encryption'], correctIndex: 1, explanation: 'Regression models continuous numerical targets.' },
      { id: 'ml-q3', question: 'Why normalize numeric features before distance-based algorithms?', options: ['To prevent large-scale features from dominating', 'To delete columns', 'To change file extensions', 'To disable loops'], correctIndex: 0, explanation: 'Feature scaling ensures each dimension contributes fairly to distance calculations.' },
    ],
  },
  {
    id: 'generative-ai-fundamentals',
    title: 'Generative AI Fundamentals',
    track: 'Artificial Intelligence',
    difficulty: 'Beginner',
    duration: '5 hrs',
    description: 'Explore how large language models, embeddings, context windows, and multimodal systems generate structured output.',
    accentTone: 'blue',
    lang: 'python',
    outcomes: [
      'Explain tokens, embeddings, and context windows clearly',
      'Design grounded workflows that verify factual claims',
      'Recognize hallucination patterns and mitigation techniques',
    ],
    lessonTopics: ['Tokens & Context Windows', 'Foundation Models & Multimodal AI', 'Grounding & Retrieval Basics', 'Evaluating Generated Content'],
    sampleCode: `def chunk_text(text, max_words=6):
    words = text.split()
    return [" ".join(words[i:i+max_words]) for i in range(0, len(words), max_words)]

print(chunk_text("PROPORIX teaches software AI hardware and robotics globally"))`,
    exercise: 'Modify chunk_text to preserve a 2-word overlap between consecutive chunks.',
    projectTitle: 'Document Study Summarizer Spec',
    projectSummary: 'Design a grounded study assistant workflow that chunks notes and cites source paragraphs.',
    projectSteps: ['Define clean chunking strategy', 'Specify citation verification rules', 'Create 5 test prompts for accuracy'],
    quiz: [
      { id: 'gen-q1', question: 'What is a token in a language model?', options: ['A physical microchip', 'A subword/character unit processed by the model', 'A CSS variable', 'A database backup'], correctIndex: 1, explanation: 'Models process text as numeric token IDs representing words or subword pieces.' },
      { id: 'gen-q2', question: 'What reduces factual hallucinations in Q&A systems?', options: ['Removing all context', 'Grounding answers in verified retrieved documents', 'Using smaller fonts', 'Skipping evaluation'], correctIndex: 1, explanation: 'Retrieval-augmented grounding gives the model authoritative source text to cite.' },
      { id: 'gen-q3', question: 'What is an embedding?', options: ['An HTML iframe', 'A numeric vector capturing semantic meaning', 'A server restart', 'A git branch'], correctIndex: 1, explanation: 'Embeddings represent text or media as dense vectors enabling similarity search.' },
    ],
  },
  {
    id: 'prompt-engineering',
    title: 'Prompt Engineering',
    track: 'Artificial Intelligence',
    difficulty: 'Beginner',
    duration: '4 hrs',
    description: 'Write precise instructions, few-shot examples, structured schemas, and systematic prompt evaluations.',
    accentTone: 'blue',
    lang: 'javascript',
    outcomes: [
      'Structure prompts with clear role, context, constraints, and output format',
      'Use few-shot examples to stabilize formatting and tone',
      'Evaluate prompt revisions consistently across edge cases',
    ],
    lessonTopics: ['Clarity & Constraint Framing', 'Few-Shot Examples & Structure', 'JSON Output Schemas', 'Testing & Prompt Iteration'],
    sampleCode: `const promptSpec = {
  role: "Engineering Tutor",
  audience: "Beginner",
  format: "3 concise bullet points + 1 practice question",
  topic: "Ohm's Law",
};
console.log(JSON.stringify(promptSpec, null, 2));`,
    exercise: 'Create a second promptSpec targeting an intermediate learner asking about PWM signals.',
    projectTitle: 'Reusable Study Prompt Library',
    projectSummary: 'Assemble and test 6 structured prompt templates for explaining code, debugging, and quiz prep.',
    projectSteps: ['Write explicit constraints per template', 'Test against ambiguous inputs', 'Record clarity improvements'],
    quiz: [
      { id: 'pe-q1', question: 'What does few-shot prompting include?', options: ['Zero instructions', 'Concrete input-output examples inside the prompt', 'Encrypted keys', 'Random images'], correctIndex: 1, explanation: 'Few-shot examples demonstrate the desired reasoning pattern and format.' },
      { id: 'pe-q2', question: 'Why specify an explicit output schema when integrating AI into software?', options: ['To parse responses reliably', 'To slow responses', 'To avoid HTML', 'To hide errors'], correctIndex: 0, explanation: 'Strict schemas make downstream validation and rendering predictable.' },
      { id: 'pe-q3', question: 'How do you know if a prompt edit improved quality?', options: ['Guess once', 'Test both versions on a repeatable evaluation set', 'Make it longer arbitrarily', 'Use all caps'], correctIndex: 1, explanation: 'Repeatable evaluation sets objectively measure prompt regressions and gains.' },
    ],
  },
  {
    id: 'applied-ai-projects',
    title: 'Applied AI Projects',
    track: 'Artificial Intelligence',
    difficulty: 'Intermediate',
    duration: '8 hrs',
    description: 'Architect end-to-end AI features combining server APIs, structured outputs, fallback states, and user feedback.',
    accentTone: 'indigo',
    lang: 'typescript',
    outcomes: [
      'Integrate server-side AI endpoints safely with loading and error states',
      'Combine user context cleanly with bounded prompt inputs',
      'Measure utility and handle rate limits gracefully',
    ],
    lessonTopics: ['Product Problem Scoping', 'Server-Side API Architecture', 'Structured Output Parsing', 'Reliability, Latency & Guardrails'],
    sampleCode: `function sanitizePrompt(raw: string, maxChars = 500): string {
  return raw.trim().slice(0, maxChars);
}

console.log(sanitizePrompt("  Explain binary search clearly  "));`,
    exercise: 'Extend sanitizePrompt to reject blank inputs with a clear error message.',
    projectTitle: 'Smart Study Flashcard Generator',
    projectSummary: 'Design an end-to-end app spec that turns lesson notes into validated quiz flashcards.',
    projectSteps: ['Define server proxy contract', 'Validate returned JSON cards', 'Provide retry and manual edit flows'],
    quiz: [
      { id: 'aai-q1', question: 'Why route AI model calls through a backend API endpoint?', options: ['To keep API keys private and enforce validation', 'To disable HTTPS', 'To skip UI states', 'To block TypeScript'], correctIndex: 0, explanation: 'Server routes keep credentials out of browsers and enforce rate/input guardrails.' },
      { id: 'aai-q2', question: 'What should a UI display when an AI API returns an error or rate limit?', options: ['A silent fake answer', 'A clear error message and retry option', 'A blank screen', 'Raw stack traces'], correctIndex: 1, explanation: 'Honest, actionable error states preserve user trust.' },
      { id: 'aai-q3', question: 'Bounding user prompt length helps prevent what?', options: ['Valid styling', 'Excessive token usage and latency', 'Fast parsing', 'Clean fonts'], correctIndex: 1, explanation: 'Input caps protect cost, latency, and context window capacity.' },
    ],
  },
  {
    id: 'computer-vision-basics',
    title: 'Computer Vision Basics',
    track: 'Artificial Intelligence',
    difficulty: 'Intermediate',
    duration: '7 hrs',
    description: 'Explore image pixels, color channels, filtering, edge detection, and modern image classification pipelines.',
    accentTone: 'teal',
    lang: 'python',
    outcomes: [
      'Represent digital images as multi-dimensional numeric arrays',
      'Understand convolution filters, edges, and resolution trade-offs',
      'Evaluate image classifier confidence and failure cases',
    ],
    lessonTopics: ['Pixels, Channels & Resolution', 'Filters & Edge Detection', 'Feature Extraction & CNN Intuition', 'Classification Pipelines & Ethics'],
    sampleCode: `# Grayscale luminance formula for an RGB pixel
def rgb_to_gray(r, g, b):
    return round(0.299 * r + 0.587 * g + 0.114 * b, 2)

print("Gray value:", rgb_to_gray(37, 99, 235))`,
    exercise: 'Write a threshold function that classifies grayscale values >= 128 as bright and others as dark.',
    projectTitle: 'Image Classification Demo',
    projectSummary: 'Document a complete pipeline from image preprocessing through top-k label evaluation.',
    projectSteps: ['Resize and normalize input pixel tensors', 'Define confusion matrix checks', 'Test under varied lighting conditions'],
    quiz: [
      { id: 'cv-q1', question: 'How many color channels does a standard RGB image have?', options: ['1', '2', '3', '8'], correctIndex: 2, explanation: 'RGB images contain Red, Green, and Blue intensity channels.' },
      { id: 'cv-q2', question: 'Which luminance channel contributes most to perceived brightness in human vision?', options: ['Red', 'Green', 'Blue', 'Alpha'], correctIndex: 1, explanation: 'Human eyes are most sensitive to green light (weight ~0.587).' },
      { id: 'cv-q3', question: 'What does an edge-detection filter highlight?', options: ['Flat uniform areas', 'Sharp intensity transitions', 'Audio waveforms', 'Text encoding'], correctIndex: 1, explanation: 'Edge detectors emphasize regions where pixel brightness changes abruptly.' },
    ],
  },

  // ---- HARDWARE & ELECTRONICS (5) ----
  {
    id: 'arduino-fundamentals',
    title: 'Arduino Fundamentals',
    track: 'Hardware & Electronics',
    difficulty: 'Beginner',
    duration: '6 hrs',
    description: 'Program digital I/O, analog readings, PWM outputs, and serial debugging on the Arduino Uno platform.',
    accentTone: 'teal',
    image: '/src/assets/images/hardware_microcontroller_1798018379803.jpg',
    lang: 'cpp',
    outcomes: [
      'Understand Arduino Uno pin layout, power limits, and setup()/loop() lifecycle',
      'Control LEDs and buzzers safely using current-limiting resistors',
      'Read analog sensors and inspect values via Serial Monitor',
    ],
    lessonTopics: ['Board Anatomy & Safety', 'Digital Output & PWM', 'Analog Inputs & Voltage Dividers', 'Serial Debugging & Timing'],
    sampleCode: `// Blink pattern using non-blocking timing concepts
const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}`,
    exercise: 'Modify the duty cycle so the LED stays ON for 200ms and OFF for 800ms.',
    projectTitle: 'Arduino LED Signal Controller',
    projectSummary: 'Wire and program a multi-pattern LED status indicator controlled by a push button.',
    projectSteps: ['Calculate series resistor value (220–330Ω)', 'Debounce button input cleanly', 'Cycle through 3 distinct blink modes'],
    quiz: [
      { id: 'ard-q1', question: 'What is the operating logic voltage of a standard Arduino Uno?', options: ['1.8 V', '3.3 V', '5 V', '12 V'], correctIndex: 2, explanation: 'The ATmega328P on Arduino Uno operates at 5V logic.' },
      { id: 'ard-q2', question: 'Why connect a resistor in series with an LED?', options: ['To boost voltage', 'To limit current and protect the LED and pin', 'To store wireless data', 'To slow clock speed'], correctIndex: 1, explanation: 'LEDs have very low forward resistance and require current limiting.' },
      { id: 'ard-q3', question: 'Which function runs exactly once after power-up or reset?', options: ['loop()', 'setup()', 'pinMode()', 'delay()'], correctIndex: 1, explanation: 'setup() initializes pins and serial communication once on boot.' },
    ],
  },
  {
    id: 'esp32-iot-basics',
    title: 'ESP32 & IoT Basics',
    track: 'Hardware & Electronics',
    difficulty: 'Intermediate',
    duration: '7 hrs',
    description: 'Build connected Wi-Fi and Bluetooth sensor nodes using ESP32 microcontrollers, MQTT concepts, and telemetry dashboards.',
    accentTone: 'blue',
    image: '/src/assets/images/track_hardware_robotics_1798018379690.jpg',
    lang: 'cpp',
    outcomes: [
      'Respect 3.3V logic levels and ESP32 GPIO strapping pins',
      'Transmit structured JSON telemetry payloads over Wi-Fi',
      'Apply power-saving sleep modes for battery-powered nodes',
    ],
    lessonTopics: ['ESP32 Dual-Core Architecture', 'Wi-Fi Connectivity & Telemetry', 'Sensor Readouts & JSON Payloads', 'Power Management & Security'],
    sampleCode: `#include <iostream>

int main() {
    double tempC = 24.6;
    int humidity = 58;
    std::cout << "{\\"tempC\\":" << tempC << ",\\"humidity\\":" << humidity << "}\\n";
    return 0;
}`,
    exercise: 'Add a deviceId field and timestamp to the JSON telemetry message format.',
    projectTitle: 'Weather Sensor Dashboard',
    projectSummary: 'Stream temperature and humidity samples from an ESP32 node into a clean dashboard view.',
    projectSteps: ['Wire DHT/BME sensor to 3.3V rail', 'Format telemetry JSON reliably', 'Visualize live min/max/current readings'],
    quiz: [
      { id: 'esp-q1', question: 'What is the safe GPIO logic voltage for an ESP32?', options: ['3.3 V', '5 V', '9 V', '12 V'], correctIndex: 0, explanation: 'ESP32 GPIOs are strictly 3.3V logic; 5V inputs can damage the chip.' },
      { id: 'esp-q2', question: 'Which lightweight protocol is widely used for IoT sensor telemetry?', options: ['MQTT', 'VGA', 'HDMI', 'BIOS'], correctIndex: 0, explanation: 'MQTT uses a compact publish/subscribe model suited for constrained networks.' },
      { id: 'esp-q3', question: 'Why use deep sleep on a battery IoT sensor?', options: ['To increase heat', 'To drastically reduce average current draw', 'To brighten LEDs', 'To double flash size'], correctIndex: 1, explanation: 'Deep sleep powers down radios and CPU cores between periodic readings.' },
    ],
  },
  {
    id: 'electronics-fundamentals',
    title: 'Electronics Fundamentals',
    track: 'Hardware & Electronics',
    difficulty: 'Beginner',
    duration: '6 hrs',
    description: 'Master voltage, current, resistance, Ohm’s Law, breadboards, capacitors, diodes, and circuit safety.',
    accentTone: 'slate',
    lang: 'python',
    outcomes: [
      'Apply Ohm’s Law (V = I × R) and power formulas (P = V × I) confidently',
      'Read schematic symbols for resistors, capacitors, diodes, and transistors',
      'Build and test tidy breadboard circuits without short circuits',
    ],
    lessonTopics: ['Voltage, Current & Resistance', 'Series vs Parallel Circuits', 'Passive Components & Decoupling', 'Multimeter Debugging Habits'],
    sampleCode: `def ohms_law_current(voltage, resistance):
    return voltage / resistance

print("Current (A):", round(ohms_law_current(5.0, 220.0), 4))`,
    exercise: 'Calculate the power dissipated by a 330Ω resistor connected across 5V.',
    projectTitle: 'Breadboard Voltage Divider Lab',
    projectSummary: 'Design and verify a safe 5V-to-3.3V resistive divider for logic-level learning.',
    projectSteps: ['Select resistor pair values', 'Verify output voltage mathematically', 'Confirm unloaded measurement safely'],
    quiz: [
      { id: 'el-q1', question: 'According to Ohm’s Law, what equals I × R?', options: ['Power', 'Voltage', 'Capacitance', 'Frequency'], correctIndex: 1, explanation: 'V = I × R relates voltage (V), current (I), and resistance (R).' },
      { id: 'el-q2', question: 'What is the primary role of a decoupling capacitor near an IC power pin?', options: ['Generate radio waves', 'Smooth sudden voltage dips and noise', 'Replace ground', 'Measure temperature'], correctIndex: 1, explanation: 'Decoupling capacitors act as tiny local charge reservoirs stabilizing supply rails.' },
      { id: 'el-q3', question: 'Two identical resistors in parallel have what total resistance?', options: ['Double one resistor', 'Half one resistor', 'Four times', 'Zero'], correctIndex: 1, explanation: 'Parallel paths reduce effective resistance: R/2 for two equal resistors.' },
    ],
  },
  {
    id: 'computer-hardware-essentials',
    title: 'Computer Hardware Essentials',
    track: 'Hardware & Electronics',
    difficulty: 'Beginner',
    duration: '5 hrs',
    description: 'Explore CPUs, RAM, SSDs, motherboards, buses, cooling, and how modern computing hardware executes software.',
    accentTone: 'navy',
    image: '/src/assets/images/hardware_processor_pcb_1798018377750.jpg',
    lang: 'python',
    outcomes: [
      'Explain how CPU cores, cache, RAM, and NVMe SSDs collaborate',
      'Identify bottlenecks between memory bandwidth, compute, and storage I/O',
      'Understand ESD safety and clean thermal design basics',
    ],
    lessonTopics: ['CPU Architecture & Clock Cycles', 'Memory Hierarchy & RAM', 'Storage: HDD vs SATA vs NVMe SSD', 'Power Delivery & Thermal Design'],
    sampleCode: `storage_tiers = [
    ("L1 Cache", "Sub-nanosecond"),
    ("RAM (DDR5)", "Tens of nanoseconds"),
    ("NVMe SSD", "Tens of microseconds"),
]
for tier, latency in storage_tiers:
    print(f"{tier}: {latency}")`,
    exercise: 'Add L2/L3 cache and cloud object storage to compare their relative speed tiers.',
    projectTitle: 'Workstation Component Specification',
    projectSummary: 'Select balanced CPU, RAM, storage, and power components for a student coding workstation.',
    projectSteps: ['Document workload requirements', 'Match socket and power budget', 'Verify upgradeability path'],
    quiz: [
      { id: 'hw-q1', question: 'Which memory loses its contents when power is turned off?', options: ['NVMe SSD', 'RAM', 'ROM', 'NAND Flash'], correctIndex: 1, explanation: 'DRAM/RAM is volatile memory used for active programs and data.' },
      { id: 'hw-q2', question: 'Why is CPU L1 cache much smaller than main RAM?', options: ['Cost, die area, and speed physics', 'Software limits it to 1 MB', 'No power is allowed', 'It uses spinning disks'], correctIndex: 0, explanation: 'SRAM cache cells are fast but physically larger and more expensive per bit than DRAM.' },
      { id: 'hw-q3', question: 'Which component distributes regulated power and high-speed traces between CPU, RAM, and peripherals?', options: ['Monitor', 'Motherboard PCB', 'Keyboard', 'USB mouse'], correctIndex: 1, explanation: 'The motherboard printed circuit board interconnects all core system components.' },
    ],
  },
  {
    id: 'sensors-microcontrollers',
    title: 'Sensors & Microcontrollers',
    track: 'Hardware & Electronics',
    difficulty: 'Intermediate',
    duration: '6 hrs',
    description: 'Interface temperature, ultrasonic, light, and motion sensors using ADC, I2C, SPI, and UART protocols.',
    accentTone: 'teal',
    lang: 'cpp',
    outcomes: [
      'Choose the right bus protocol (Analog, I2C, SPI, UART) for a given sensor',
      'Convert raw ADC counts into accurate physical units',
      'Filter noisy measurements with simple moving averages',
    ],
    lessonTopics: ['Analog-to-Digital Conversion', 'I2C, SPI & UART Compared', 'Calibration & Filtering Noise', 'Safe Wiring & Pull-Up Resistors'],
    sampleCode: `#include <iostream>

int main() {
    int adcValue = 512; // 10-bit ADC (0..1023)
    double voltage = (adcValue / 1023.0) * 5.0;
    std::cout << "Measured voltage: " << voltage << " V\\n";
    return 0;
}`,
    exercise: 'Adapt the calculation for a 12-bit ESP32 ADC (0..4095) running at 3.3V.',
    projectTitle: 'Multi-Sensor Environmental Monitor',
    projectSummary: 'Combine temperature and distance sensing into one calibrated readout specification.',
    projectSteps: ['Assign non-conflicting pins/addresses', 'Smooth raw samples with a 5-point average', 'Log anomalies cleanly'],
    quiz: [
      { id: 'sm-q1', question: 'How many signal wires does standard I2C require (excluding power and ground)?', options: ['1', '2 (SDA and SCL)', '4', '8'], correctIndex: 1, explanation: 'I2C uses a shared data line (SDA) and clock line (SCL).' },
      { id: 'sm-q2', question: 'What is the maximum integer reading of a 10-bit ADC?', options: ['255', '512', '1023', '4095'], correctIndex: 2, explanation: '2^10 = 1024 discrete steps, indexed from 0 to 1023.' },
      { id: 'sm-q3', question: 'Why apply a moving average to sensor readings?', options: ['To introduce random errors', 'To smooth transient electrical noise', 'To disconnect power', 'To increase voltage'], correctIndex: 1, explanation: 'Averaging consecutive readings dampens high-frequency jitter.' },
    ],
  },

  // ---- ROBOTICS & AUTOMATION (4) ----
  {
    id: 'robotics-fundamentals',
    title: 'Robotics Fundamentals',
    track: 'Robotics & Automation',
    difficulty: 'Beginner',
    duration: '6 hrs',
    description: 'Learn the sense-plan-act architecture uniting mechanical frames, sensors, actuators, and embedded controllers.',
    accentTone: 'navy',
    image: '/src/assets/images/track_hardware_robotics_1798018379690.jpg',
    lang: 'python',
    outcomes: [
      'Map any robot into sensing, decision-making, and actuation subsystems',
      'Distinguish open-loop and closed-loop feedback control',
      'Calculate basic power and battery runtime budgets',
    ],
    lessonTopics: ['Sense–Plan–Act Loop', 'Chassis, Wheels & Degrees of Freedom', 'Open-Loop vs Closed-Loop Control', 'Safety & Power Budgeting'],
    sampleCode: `def obstacle_action(distance_cm):
    if distance_cm < 20:
        return "Stop & Turn"
    if distance_cm < 45:
        return "Slow Down"
    return "Move Forward"

print(obstacle_action(18))`,
    exercise: 'Add a "Reverse" state when distance_cm drops below 10 cm.',
    projectTitle: 'Autonomous Rover Architecture Plan',
    projectSummary: 'Design the wiring, power rail, sensors, and control state machine for a compact rover.',
    projectSteps: ['Separate logic and motor power rails', 'Map ultrasonic clearance zones', 'Define fail-safe stop behavior'],
    quiz: [
      { id: 'rob-q1', question: 'Which three stages form the classic robotics loop?', options: ['Draw, Paint, Print', 'Sense, Plan, Act', 'Boot, Crash, Reset', 'Save, Load, Copy'], correctIndex: 1, explanation: 'Robots sense the environment, compute decisions, and act through actuators.' },
      { id: 'rob-q2', question: 'What defines closed-loop control?', options: ['No sensors', 'Using feedback to correct output error', 'Manual switches only', 'Fixed timers'], correctIndex: 1, explanation: 'Closed-loop systems compare measured feedback against a target setpoint.' },
      { id: 'rob-q3', question: 'Why separate logic power from motor power when possible?', options: ['To prevent motor voltage spikes from resetting the controller', 'To make wiring heavier', 'To disable sensors', 'To slow code'], correctIndex: 0, explanation: 'Motor startups draw high inrush current and introduce inductive noise.' },
    ],
  },
  {
    id: 'motor-control-concepts',
    title: 'Motor Control Concepts',
    track: 'Robotics & Automation',
    difficulty: 'Intermediate',
    duration: '6 hrs',
    description: 'Drive DC, servo, and stepper motors accurately using H-bridges, PWM duty cycles, and driver protection.',
    accentTone: 'slate',
    lang: 'cpp',
    outcomes: [
      'Explain why microcontrollers cannot drive motors directly from GPIO pins',
      'Use H-bridges for bidirectional DC motor control and PWM speed scaling',
      'Control servo horn angles using pulse width modulation',
    ],
    lessonTopics: ['DC, Servo & Stepper Compared', 'H-Bridge Direction Logic', 'PWM Speed Control', 'Flyback Protection & Current Limits'],
    sampleCode: `#include <iostream>

int angleToPulseUs(int angle) {
    return 500 + (angle * 2000) / 180;
}

int main() {
    std::cout << "90 deg pulse: " << angleToPulseUs(90) << " us\\n";
    return 0;
}`,
    exercise: 'Clamp the angle input between 0 and 180 degrees before computing the pulse width.',
    projectTitle: 'Dual-Motor H-Bridge Driver Plan',
    projectSummary: 'Specify PWM control signals and current limits for a differential-drive robot base.',
    projectSteps: ['Document forward/reverse/brake truth table', 'Match driver chip current rating', 'Add soft-start ramp logic'],
    quiz: [
      { id: 'mc-q1', question: 'What circuit reverses current direction through a brushed DC motor?', options: ['H-Bridge', 'Voltage divider', 'USB hub', 'Pull-up resistor'], correctIndex: 0, explanation: 'An H-bridge switches four transistors to drive current in either direction.' },
      { id: 'mc-q2', question: 'How does PWM control average motor speed?', options: ['By varying the ON-time duty cycle rapidly', 'By changing wire color', 'By reducing clock frequency permanently', 'By disconnecting ground'], correctIndex: 0, explanation: 'Higher duty cycles deliver more average power per switching period.' },
      { id: 'mc-q3', question: 'What protects electronics from inductive voltage spikes when a motor switches off?', options: ['Flyback diodes', 'Extra LEDs', 'Longer cables', 'Thermal paste'], correctIndex: 0, explanation: 'Flyback diodes safely recirculate collapsing magnetic-field current.' },
    ],
  },
  {
    id: 'sensor-based-robotics',
    title: 'Sensor-Based Robotics',
    track: 'Robotics & Automation',
    difficulty: 'Intermediate',
    duration: '7 hrs',
    description: 'Fuse ultrasonic ranging, IR line arrays, and IMU feedback into responsive autonomous behaviors.',
    accentTone: 'teal',
    lang: 'python',
    outcomes: [
      'Convert ultrasonic echo durations into accurate distance measurements',
      'Implement threshold and proportional steering logic for line followers',
      'Handle missing or out-of-range sensor readings gracefully',
    ],
    lessonTopics: ['Ultrasonic Time-of-Flight Math', 'IR Line-Sensing Arrays', 'Proportional Steering Basics', 'Sensor Fusion Intuition'],
    sampleCode: `def echo_to_cm(duration_us):
    # Speed of sound ~0.0343 cm/us (round trip divided by 2)
    return round((duration_us * 0.0343) / 2, 1)

print("Distance (cm):", echo_to_cm(1166))`,
    exercise: 'Write a check that ignores readings above 400 cm as out-of-range.',
    projectTitle: 'Obstacle-Avoiding Robot Behavior',
    projectSummary: 'Design and verify sensor polling and steering state transitions for autonomous navigation.',
    projectSteps: ['Filter noisy echo spikes', 'Implement stop-scan-steer recovery', 'Log steering decisions cleanly'],
    quiz: [
      { id: 'sr-q1', question: 'Why divide (time × speed of sound) by 2 for an ultrasonic sensor?', options: ['Because the pulse travels to the object and back', 'For Fahrenheit conversion', 'To round down', 'To invert polarity'], correctIndex: 0, explanation: 'The measured echo duration represents a round-trip path.' },
      { id: 'sr-q2', question: 'What advantage does proportional steering offer over simple on/off turns?', options: ['Smoother error correction', 'No motors needed', 'Zero math', 'Slower sensors'], correctIndex: 0, explanation: 'Scaling turn strength with error reduces oscillation and overshoot.' },
      { id: 'sr-q3', question: 'How should code treat a timed-out sensor reading?', options: ['Treat it as 0 distance blindly', 'Discard/flag it and fail safe', 'Freeze the loop forever', 'Increase voltage'], correctIndex: 1, explanation: 'Explicitly handling timeouts prevents erratic false stops or collisions.' },
    ],
  },
  {
    id: 'automation-projects',
    title: 'Automation Projects',
    track: 'Robotics & Automation',
    difficulty: 'Advanced',
    duration: '8 hrs',
    description: 'Combine state machines, relays, schedules, and alert telemetry to automate physical workflows safely.',
    accentTone: 'navy',
    lang: 'python',
    outcomes: [
      'Model reliable automation workflows as finite state machines',
      'Apply hysteresis bands to prevent rapid relay chatter',
      'Design clear manual overrides and safety cutoffs',
    ],
    lessonTopics: ['Finite State Machines', 'Hysteresis & Threshold Control', 'Safe Relay & Load Switching', 'Monitoring & Failure Alerts'],
    sampleCode: `def fan_control(temp_c, currently_on):
    if temp_c >= 30.0:
        return True
    if temp_c <= 27.0:
        return False
    return currently_on

print("Fan ON:", fan_control(28.5, True))`,
    exercise: 'Explain what happens around 29.9°C without the 27°C–30°C hysteresis band.',
    projectTitle: 'Automated Greenhouse Controller',
    projectSummary: 'Architect an environmental control loop managing irrigation, ventilation, and alert logs.',
    projectSteps: ['Define safe operating state transitions', 'Add hysteresis dead-bands', 'Document manual override switches'],
    quiz: [
      { id: 'ap-q1', question: 'What does hysteresis prevent in threshold controllers?', options: ['Rapid on/off chattering near the setpoint', 'High screen resolution', 'Fast Wi-Fi', 'Proper grounding'], correctIndex: 0, explanation: 'Separate turn-on and turn-off thresholds stabilize actuators against small fluctuations.' },
      { id: 'ap-q2', question: 'Why include a hardware manual override in physical automation?', options: ['For safe shutdown and maintenance if software fails', 'To disable sensors permanently', 'To save disk space', 'To avoid resistors'], correctIndex: 0, explanation: 'Physical overrides ensure human safety during unexpected faults.' },
      { id: 'ap-q3', question: 'A finite state machine is defined by states and what?', options: ['Transitions triggered by events/conditions', 'CSS colors', 'Random delays', 'File sizes'], correctIndex: 0, explanation: 'State machines cleanly formalize allowable transitions between states.' },
    ],
  },

  // ---- CLOUD & DATA (4) ----
  {
    id: 'cloud-computing-fundamentals',
    title: 'Cloud Computing Fundamentals',
    track: 'Cloud & Data',
    difficulty: 'Beginner',
    duration: '5 hrs',
    description: 'Understand compute, storage, networking, regions, serverless APIs, and cost-conscious cloud architecture.',
    accentTone: 'blue',
    image: '/src/assets/images/track_cloud_data_1798018377771.jpg',
    lang: 'javascript',
    outcomes: [
      'Compare IaaS, PaaS, and SaaS deployment models accurately',
      'Recognize regions, availability zones, and managed database concepts',
      'Plan basic least-privilege access and cost guardrails',
    ],
    lessonTopics: ['Service Models & Virtualization', 'Regions, Scaling & Reliability', 'Storage, Databases & APIs', 'Identity, Security & Cost Basics'],
    sampleCode: `const architecture = {
  frontend: "Static CDN hosting",
  api: "Managed serverless container",
  database: "Document / relational managed DB",
  security: "Least-privilege IAM + HTTPS",
};
console.log(architecture);`,
    exercise: 'Map one personal project to its minimal IaaS, PaaS, or managed service choices.',
    projectTitle: 'Global Web App Cloud Blueprint',
    projectSummary: 'Draft a clean architecture diagram detailing CDN, API, storage, and security boundaries.',
    projectSteps: ['Choose compute and database tiers', 'Define backup and monitoring targets', 'Estimate baseline free-tier usage'],
    quiz: [
      { id: 'cc-q1', question: 'Which model provides managed runtime platforms so developers focus on application code?', options: ['PaaS', 'Bare-metal cabling', 'BIOS', 'SATA'], correctIndex: 0, explanation: 'Platform as a Service abstracts server patching and runtime management.' },
      { id: 'cc-q2', question: 'What does horizontal scaling mean?', options: ['Adding more instances to share load', 'Making a monitor wider', 'Increasing font size', 'Turning off encryption'], correctIndex: 0, explanation: 'Horizontal scaling distributes demand across additional compute nodes.' },
      { id: 'cc-q3', question: 'What is the principle of least privilege?', options: ['Grant every user admin access', 'Grant only the permissions strictly required for a task', 'Store keys publicly', 'Skip authentication'], correctIndex: 1, explanation: 'Least privilege limits blast radius if any credential or service is compromised.' },
    ],
  },
  {
    id: 'data-analytics',
    title: 'Data Analytics',
    track: 'Cloud & Data',
    difficulty: 'Beginner',
    duration: '6 hrs',
    description: 'Clean raw datasets, compute meaningful summary metrics, spot trends, and communicate insights clearly.',
    accentTone: 'teal',
    lang: 'python',
    outcomes: [
      'Clean missing values, duplicates, and inconsistent units systematically',
      'Choose appropriate mean, median, and percentile summaries',
      'Select clear chart types that match the question being asked',
    ],
    lessonTopics: ['Asking Measurable Questions', 'Cleaning & Validating Data', 'Descriptive Metrics & Outliers', 'Clear Visual Storytelling'],
    sampleCode: `values = [12, 14, 15, 16, 95]
avg = sum(values) / len(values)
sorted_vals = sorted(values)
median = sorted_vals[len(sorted_vals) // 2]
print(f"Mean: {avg:.1f} | Median: {median}")`,
    exercise: 'Explain why the median (15) represents the typical value better than the mean (30.4) here.',
    projectTitle: 'Data Analysis Dashboard Brief',
    projectSummary: 'Analyze a course-completion dataset and present clear findings without misleading charts.',
    projectSteps: ['Audit missing or duplicate rows', 'Compute segment breakdowns', 'Pair every chart with one clear takeaway'],
    quiz: [
      { id: 'da-q1', question: 'Which metric is less distorted by extreme outliers?', options: ['Median', 'Mean', 'Sum', 'Range'], correctIndex: 0, explanation: 'The median depends on order position rather than extreme numeric magnitude.' },
      { id: 'da-q2', question: 'Which chart best compares category totals side by side?', options: ['Bar chart', 'Empty table', 'Scatter plot of text', 'Gauge with no scale'], correctIndex: 0, explanation: 'Bar charts make magnitude comparisons across discrete categories accurate.' },
      { id: 'da-q3', question: 'What should always be checked before trusting an analytical summary?', options: ['Data quality and missing values', 'Only background color', 'Font weight', 'Screen size'], correctIndex: 0, explanation: 'Cleaning and validating raw records prevents misleading conclusions.' },
    ],
  },
  {
    id: 'database-fundamentals',
    title: 'Database Fundamentals',
    track: 'Cloud & Data',
    difficulty: 'Intermediate',
    duration: '7 hrs',
    description: 'Compare relational and document databases, design clean schemas, understand indexing, and prevent data anomalies.',
    accentTone: 'indigo',
    lang: 'sql',
    outcomes: [
      'Normalize relational entities and model relationships cleanly',
      'Compare SQL tables versus NoSQL document collections',
      'Use indexes purposefully to accelerate read queries',
    ],
    lessonTopics: ['Relational vs Document Models', 'Normalization & Keys', 'Indexes & Query Cost', 'Transactions & Consistency'],
    sampleCode: `SELECT difficulty, COUNT(*) AS total_courses
FROM courses
GROUP BY difficulty;`,
    exercise: 'Describe one scenario better suited for a relational database and one for a document store.',
    projectTitle: 'Academy Schema Design Document',
    projectSummary: 'Model learners, courses, lessons, enrollments, and certificates with integrity constraints.',
    projectSteps: ['Identify primary entities and keys', 'Choose embedded fields vs references', 'Document primary read/write query paths'],
    quiz: [
      { id: 'db-q1', question: 'What is the main trade-off of adding many database indexes?', options: ['Faster reads, slightly slower writes and extra storage', 'No reads allowed', 'Zero storage cost', 'Automatic UI design'], correctIndex: 0, explanation: 'Indexes speed lookups but must be updated on inserts, updates, and deletes.' },
      { id: 'db-q2', question: 'What does ACID stand for in transactional databases?', options: ['Atomicity, Consistency, Isolation, Durability', 'Async, Cloud, Index, Data', 'Array, Class, Input, Debug', 'Active, Cache, ID, Disk'], correctIndex: 0, explanation: 'ACID properties safeguard reliable multi-step database transactions.' },
      { id: 'db-q3', question: 'In Firestore/document stores, why avoid unbounded arrays inside one document?', options: ['Documents have size limits and update costs grow with doc size', 'Arrays cannot hold strings', 'JSON forbids arrays', 'Reads stop working'], correctIndex: 0, explanation: 'Subcollections scale better than growing single-document arrays.' },
    ],
  },
  {
    id: 'excel-data-analysis',
    title: 'Excel for Data Analysis',
    track: 'Cloud & Data',
    difficulty: 'Beginner',
    duration: '5 hrs',
    description: 'Use formulas, lookup functions, pivot tables, and clean formatting to turn spreadsheets into reliable reports.',
    accentTone: 'teal',
    lang: 'python',
    outcomes: [
      'Apply SUMIFS, COUNTIFS, IF, and modern lookup formulas accurately',
      'Summarize large tabular datasets rapidly using Pivot Tables',
      'Separate raw input tabs from calculation and presentation sheets',
    ],
    lessonTopics: ['Clean Spreadsheet Architecture', 'Core Logic & Lookup Formulas', 'Pivot Tables & Segmentation', 'Conditional Formatting & Charts'],
    sampleCode: `# Equivalent logic of Excel =SUMIFS(hours, track, "Programming")
rows = [
    ("Programming", 6),
    ("AI", 5),
    ("Programming", 8),
]
print("Programming hours:", sum(h for t, h in rows if t == "Programming"))`,
    exercise: 'Write a companion calculation mirroring =COUNTIF(track, "AI").',
    projectTitle: 'Monthly Study & Budget Tracker',
    projectSummary: 'Design a clean workbook separating raw entries, summary formulas, and executive charts.',
    projectSteps: ['Structure tidy header rows with no merged cells', 'Build category totals via SUMIFS', 'Add a visual summary dashboard sheet'],
    quiz: [
      { id: 'ex-q1', question: 'Why keep raw data free of merged cells?', options: ['Filtering, sorting, and pivot tables work reliably', 'It changes screen contrast', 'It shrinks formulas', 'It enables dark mode'], correctIndex: 0, explanation: 'Merged cells break sorting, lookup ranges, and automated summarization.' },
      { id: 'ex-q2', question: 'Which function adds numbers matching multiple criteria?', options: ['SUMIFS', 'AVERAGE', 'TRIM', 'LEN'], correctIndex: 0, explanation: 'SUMIFS sums values that satisfy one or more conditions.' },
      { id: 'ex-q3', question: 'What is the purpose of a Pivot Table?', options: ['Quickly aggregate and cross-tabulate data without complex formulas', 'Edit photographs', 'Compile C++', 'Send emails'], correctIndex: 0, explanation: 'Pivot Tables dynamically group, count, and sum structured rows.' },
    ],
  },
];

export const INITIAL_COURSES: Course[] = COURSE_SPECS.map(createCourse);

export function getCourseById(courses: Course[], id: string): Course | undefined {
  return courses.find((c) => c.id === id);
}
