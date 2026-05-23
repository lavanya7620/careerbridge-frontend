import { useState } from "react"
import Sidebar from "../../components/Sidebar"

const QUESTIONS = {
  "Python": [
    { q: "What is the difference between a list and a tuple in Python?", a: "Lists are mutable (can be changed), tuples are immutable (cannot be changed). Lists use [], tuples use (). Tuples are faster and used for fixed data." },
    { q: "What are Python decorators?", a: "Decorators are functions that modify the behavior of another function. They use the @symbol. Common examples are @staticmethod, @classmethod, and custom decorators for logging or authentication." },
    { q: "Explain list comprehension with an example.", a: "List comprehension provides a concise way to create lists. Example: squares = [x**2 for x in range(10)] creates a list of squares from 0 to 81." },
    { q: "What is the difference between deep copy and shallow copy?", a: "Shallow copy copies only the reference of nested objects. Deep copy creates completely independent copies of all nested objects. Use copy.deepcopy() for deep copy." },
    { q: "What are *args and **kwargs?", a: "*args allows a function to accept any number of positional arguments as a tuple. **kwargs allows any number of keyword arguments as a dictionary." },
  ],
  "React": [
    { q: "What is the difference between state and props?", a: "Props are read-only data passed from parent to child components. State is mutable data managed within a component that triggers re-renders when changed." },
    { q: "Explain useEffect hook and when to use it.", a: "useEffect runs side effects after render. Use it for API calls, subscriptions, or DOM manipulation. The dependency array controls when it runs." },
    { q: "What is virtual DOM and how does React use it?", a: "Virtual DOM is a lightweight copy of the real DOM. React compares (diffs) the virtual DOM with the previous version and only updates changed parts in the real DOM — this is called reconciliation." },
    { q: "What is the difference between useMemo and useCallback?", a: "useMemo memoizes a computed value. useCallback memoizes a function reference. Both prevent unnecessary recalculations on re-renders." },
    { q: "What are React keys and why are they important?", a: "Keys help React identify which items in a list have changed. They should be unique and stable — using array index as key can cause bugs." },
  ],
  "JavaScript": [
    { q: "What is the difference between == and ===?", a: "== checks value with type coercion (1 == '1' is true). === checks value AND type strictly (1 === '1' is false). Always prefer ===." },
    { q: "What is closure in JavaScript?", a: "A closure is a function that remembers variables from its outer scope even after the outer function has returned. Used for data privacy and function factories." },
    { q: "Explain Promise and async/await.", a: "Promise represents a future value. async/await is syntactic sugar over Promises that makes async code look synchronous. async functions always return a Promise." },
    { q: "What is event bubbling and capturing?", a: "Event bubbling: events propagate from child to parent. Event capturing: from parent to child. Use event.stopPropagation() to stop bubbling." },
    { q: "What is the difference between let, const, and var?", a: "var is function-scoped and hoisted. let is block-scoped, not hoisted. const is block-scoped and cannot be reassigned. Use const by default, let when needed." },
  ],
  "Machine Learning": [
    { q: "What is overfitting and how do you prevent it?", a: "Overfitting is when a model performs well on training data but poorly on new data. Prevent it using: regularization (L1/L2), dropout, cross-validation, more training data, or early stopping." },
    { q: "Explain the difference between supervised and unsupervised learning.", a: "Supervised learning uses labeled data (e.g., classification, regression). Unsupervised learning finds patterns in unlabeled data (e.g., clustering, dimensionality reduction)." },
    { q: "What is gradient descent?", a: "Gradient descent is an optimization algorithm that minimizes a loss function by iteratively moving in the direction of steepest descent. Learning rate controls the step size." },
    { q: "What is the difference between precision and recall?", a: "Precision = TP / (TP + FP) — of all predicted positives, how many are correct. Recall = TP / (TP + FN) — of all actual positives, how many did we catch." },
    { q: "What is cross-validation?", a: "Cross-validation splits data into k folds, trains on k-1 folds and tests on 1 fold, repeating k times. It gives a more reliable estimate of model performance." },
  ],
  "SQL": [
    { q: "What is the difference between INNER JOIN and LEFT JOIN?", a: "INNER JOIN returns only matching rows from both tables. LEFT JOIN returns all rows from the left table and matching rows from the right — null if no match." },
    { q: "What is indexing and why is it important?", a: "An index is a data structure that speeds up data retrieval. Without indexes, queries do full table scans. Use indexes on frequently searched or joined columns." },
    { q: "What is the difference between WHERE and HAVING?", a: "WHERE filters rows before grouping. HAVING filters groups after GROUP BY. You cannot use aggregate functions in WHERE." },
    { q: "Explain ACID properties.", a: "Atomicity: all or nothing. Consistency: data remains valid. Isolation: transactions don't interfere. Durability: committed data persists. These ensure reliable database transactions." },
    { q: "What is a subquery?", a: "A subquery is a query nested inside another query. It can be in SELECT, FROM, or WHERE clause. Correlated subqueries reference the outer query." },
  ],
  "System Design": [
    { q: "What is the difference between SQL and NoSQL databases?", a: "SQL databases are relational, use structured schemas, support ACID transactions (PostgreSQL, MySQL). NoSQL is flexible, schema-less, scales horizontally (MongoDB, Redis). Choose based on data structure and scale needs." },
    { q: "What is load balancing?", a: "Load balancing distributes incoming traffic across multiple servers to prevent overload. Common algorithms: round robin, least connections, IP hash. Examples: Nginx, AWS ALB." },
    { q: "Explain REST API design principles.", a: "REST uses HTTP methods (GET, POST, PUT, DELETE), stateless requests, resource-based URLs (/users/1), JSON responses, and proper status codes (200, 201, 404, 500)." },
    { q: "What is caching and when should you use it?", a: "Caching stores frequently accessed data in fast storage (memory) to reduce database load. Use Redis or Memcached. Cache when data is read frequently but updated rarely." },
    { q: "What is a microservices architecture?", a: "Microservices splits an application into small, independent services that communicate via APIs. Benefits: scalability, independent deployment. Drawbacks: complexity, network overhead." },
  ],
  "General HR": [
    { q: "Tell me about yourself.", a: "Structure: Present (current role/skills) → Past (education/experience) → Future (why this job). Keep it 2 minutes, professional, relevant to the role." },
    { q: "What are your strengths and weaknesses?", a: "Strength: Pick a real one relevant to the job. Weakness: Choose something genuine but not critical to the role, and explain how you're improving it." },
    { q: "Where do you see yourself in 5 years?", a: "Show ambition but align with the company. Mention skill growth, taking on responsibility, and contributing to the company's goals. Avoid 'your position' jokes." },
    { q: "Why do you want to work at our company?", a: "Research the company. Mention specific products, culture, values, or growth opportunities. Connect their mission to your goals. Shows genuine interest." },
    { q: "Describe a challenge you faced and how you solved it.", a: "Use STAR method: Situation, Task, Action, Result. Pick a real technical or team challenge. Focus on your contribution and measurable outcome." },
  ]
}

export default function InterviewPrep() {
  const [selectedTopic, setSelectedTopic] = useState("General HR")
  const [revealed, setRevealed] = useState({})
  const [search, setSearch] = useState("")

  const topics = Object.keys(QUESTIONS)

  const filteredQuestions = QUESTIONS[selectedTopic]?.filter(q =>
    q.q.toLowerCase().includes(search.toLowerCase())
  )

  const toggleReveal = (i) =>
    setRevealed(r => ({ ...r, [i]: !r[i] }))

  const revealAll = () => {
    const all = {}
    filteredQuestions.forEach((_, i) => { all[i] = true })
    setRevealed(all)
  }

  const hideAll = () => setRevealed({})

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Interview Prep</h2>
          <p className="text-slate-400 mt-1">Practice common questions by topic</p>
        </div>

        {/* Topic Pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {topics.map(t => (
            <button key={t} onClick={() => { setSelectedTopic(t); setRevealed({}) }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition
                ${selectedTopic === t
                  ? "bg-blue-600 text-white"
                  : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"}`}>
              {t}
            </button>
          ))}
        </div>

        {/* Search + Controls */}
        <div className="flex gap-3 mb-6">
          <input
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-sm"
            placeholder="Search questions..."
            value={search}
            onChange={e => setSearch(e.target.value)} />
          <button onClick={revealAll}
            className="px-4 py-2 bg-green-600/20 border border-green-500/30 text-green-400 rounded-xl text-sm hover:bg-green-600/40 transition">
            Show All Answers
          </button>
          <button onClick={hideAll}
            className="px-4 py-2 bg-white/5 border border-white/10 text-slate-400 rounded-xl text-sm hover:bg-white/10 transition">
            Hide All
          </button>
        </div>

        {/* Questions */}
        <div className="space-y-4">
          {filteredQuestions?.map((item, i) => (
            <div key={i}
              className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-blue-500/30 transition">
              {/* Question */}
              <button
                className="w-full flex justify-between items-start p-5 text-left hover:bg-white/5 transition"
                onClick={() => toggleReveal(i)}>
                <div className="flex items-start gap-3">
                  <span className="text-blue-400 font-bold text-sm mt-0.5 shrink-0">
                    Q{i + 1}.
                  </span>
                  <span className="font-medium">{item.q}</span>
                </div>
                <span className={`ml-4 shrink-0 transition-transform ${revealed[i] ? "rotate-180" : ""}`}>
                  ▼
                </span>
              </button>

              {/* Answer */}
              {revealed[i] && (
                <div className="px-5 pb-5">
                  <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-4">
                    <p className="text-xs text-green-400 font-medium mb-2">✅ Answer</p>
                    <p className="text-slate-300 text-sm leading-relaxed">{item.a}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}