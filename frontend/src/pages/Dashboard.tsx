
import './Dashboard.css'

function Dashboard() {
  // Temporary username for development.
  // Later, we will get this from the logged-in user's account.
  const userName = 'Bishnu'

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="dashboard-logo">PyPath</div>

        <nav className="dashboard-nav">
          <a href="#my-path">My Path</a>
          <a href="#practice">Practice</a>
          <a href="#account">Account</a>
          <button type="button">Log out</button>
        </nav>
      </header>

      
<main className="dashboard-main">
  <section className="welcome-section">
    <h1>Hi, {userName}!</h1>
    <p>Welcome back! Continue your Python learning journey.</p>
  </section>

  <section className="progress-section">
    <div>
      <h2>Your learning path</h2>
      <p>0 of 13 levels complete. Next up: Basics.</p>
    </div>

    <button type="button" className="continue-button">
      Continue Basics
    </button>
  </section>

  <section className="stats-grid">
    <div className="stat-card">
      <h3>Overall mastery</h3>
      <p className="stat-number">0%</p>
    </div>

    <div className="stat-card">
      <h3>Concepts mastered</h3>
      <p className="stat-number">0 of 39</p>
    </div>

    <div className="stat-card">
      <h3>Exercises passed</h3>
      <p className="stat-number">0</p>
    </div>

    <div className="stat-card">
      <h3>Current streak</h3>
      <p className="stat-number">1 day</p>
    </div>
  </section>
  
<section className="skills-section">
  <h2>Skill proficiency</h2>

  <div className="skill-item">
    <div className="skill-info">
      <span>Python foundations</span>
      <span>0%</span>
    </div>
    <div className="skill-bar">
      <div className="skill-fill" style={{ width: '0%' }}></div>
    </div>
  </div>

  <div className="skill-item">
    <div className="skill-info">
      <span>Data structures</span>
      <span>0%</span>
    </div>
    <div className="skill-bar">
      <div className="skill-fill" style={{ width: '0%' }}></div>
    </div>
  </div>

  <div className="skill-item">
    <div className="skill-info">
      <span>Advanced Python</span>
      <span>0%</span>
    </div>
    <div className="skill-bar">
      <div className="skill-fill" style={{ width: '0%' }}></div>
    </div>
  </div>
</section>

<section className="challenges-section" id="practice">
  <div className="section-heading">
    <div>
      <h2>Practice challenges</h2>
      <p>Improve your Python skills through practice.</p>
    </div>
  </div>

  <div className="challenge-filters">
    <button type="button" className="filter-active">All</button>
    <button type="button">In progress</button>
    <button type="button">Completed</button>
  </div>

  <div className="challenge-card">
    <div className="challenge-details">
      <span className="challenge-level">LEVEL 1 · EASY</span>
      <h3>Variables</h3>
      <p>
        Build confidence in basics with a guided practice
        exercise and instant feedback.
      </p>
      <span>0 of 3 concepts mastered · 8 min</span>
    </div>

    <button type="button" className="solve-button">
      Solve challenge
    </button>
  </div>
</section>

<section className="levels-section" id="my-path">
  <div className="section-heading">
    <h2>Your learning path</h2>
    <p>Follow these levels to master Python step by step.</p>
  </div>

  <div className="levels-grid">
    <article className="level-card">
      <span className="level-number">LEVEL 1 · EASY</span>
      <h3>Basics</h3>
      <p>Variables, Input and output, Operators</p>
      <button type="button" className="level-button">
        Continue
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 2 · EASY</span>
      <h3>Conditions</h3>
      <p>if/else, Comparisons, Boolean logic</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 3 · EASY</span>
      <h3>Loops</h3>
      <p>for loops, while loops, range()</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 4 · EASY</span>
      <h3>Functions</h3>
      <p>Parameters, Return values, Scope</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 5 · EASY</span>
      <h3>Strings</h3>
      <p>Indexing, Slicing, String methods</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 6 · EASY</span>
      <h3>Lists</h3>
      <p>Indexing, List methods, Comprehensions</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 7 · MEDIUM</span>
      <h3>Tuples</h3>
      <p>Creating tuples, Unpacking, Immutability</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 8 · MEDIUM</span>
      <h3>Sets</h3>
      <p>Creating sets, Set operations, Uniqueness</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 9 · MEDIUM</span>
      <h3>Dictionaries</h3>
      <p>Keys and values, Looping, Nested data</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 10 · MEDIUM</span>
      <h3>Iterators</h3>
      <p>iter() and next(), Iterables, StopIteration</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 11 · MEDIUM</span>
      <h3>Generators</h3>
      <p>yield, Generator expressions, Lazy evaluation</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 12 · MEDIUM</span>
      <h3>OOP: classes and objects</h3>
      <p>Classes, Attributes, Methods</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>

    <article className="level-card">
      <span className="level-number">LEVEL 13 · MEDIUM</span>
      <h3>OOP: inheritance</h3>
      <p>Subclasses, Overriding, super()</p>
      <button type="button" className="level-button" disabled>
        Locked
      </button>
    </article>
  </div>
</section>

</main>

    </div>
  )
}

export default Dashboard
