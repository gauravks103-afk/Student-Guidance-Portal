import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Code2,
  Compass,
  GraduationCap,
  Lightbulb,
  Link2,
  RefreshCw,
  Target,
} from 'lucide-react';
import { saveQuizResult, getMyQuizHistory } from '../services/careerService';
import { isAuthenticated } from '../services/authService';
import { PageHeader, AlertBanner } from './ui/PortalUI';

const QUESTIONS = [
  {
    id: 1,
    title: 'Primary Passion & Interests',
    question: 'What type of tech work excites you the most?',
    options: [
      {
        label: 'A. Building interactive websites, mobile apps, and user-facing digital products.',
        tracks: { webDev: 3, uiUx: 1 },
      },
      {
        label: 'B. Discovering patterns in data, statistics, predictive metrics, and business intelligence.',
        tracks: { dataScience: 3, aiMl: 1 },
      },
      {
        label: 'C. Developing intelligent algorithms, neural networks, chatbots, and AI models.',
        tracks: { aiMl: 3, dataScience: 1 },
      },
      {
        label: 'D. Defending computer systems from cyberattacks, ethical hacking, and network security.',
        tracks: { cybersecurity: 3, cloudDevOps: 1 },
      },
      {
        label: 'E. Automating cloud servers, CI/CD deployment pipelines, and global infrastructure.',
        tracks: { cloudDevOps: 3, webDev: 1 },
      },
      {
        label: 'F. Designing beautiful visual interfaces, wireframes, user psychology, and UX flows.',
        tracks: { uiUx: 3, webDev: 1 },
      },
    ],
  },
  {
    id: 2,
    title: 'Favorite Academic Subjects',
    question: 'Which subjects or academic topics do you enjoy learning the most?',
    options: [
      {
        label: 'A. Web Technologies, JavaScript frameworks, HTML/CSS, and Client-Server APIs.',
        tracks: { webDev: 3, uiUx: 1 },
      },
      {
        label: 'B. Mathematics, Probability, Statistics, and Database Management Systems (SQL).',
        tracks: { dataScience: 3, aiMl: 2 },
      },
      {
        label: 'C. Machine Learning, Artificial Intelligence, Python, and Linear Algebra.',
        tracks: { aiMl: 3, dataScience: 1 },
      },
      {
        label: 'D. Computer Networks, Operating Systems, Cryptography, and Digital Forensics.',
        tracks: { cybersecurity: 3, cloudDevOps: 1 },
      },
      {
        label: 'E. Distributed Systems, Linux Administration, and Cloud Computing Architecture.',
        tracks: { cloudDevOps: 3, cybersecurity: 1 },
      },
      {
        label: 'F. Human-Computer Interaction (HCI), Graphic Design, and Usability Engineering.',
        tracks: { uiUx: 3, webDev: 1 },
      },
    ],
  },
  {
    id: 3,
    title: 'Current Technical Strengths',
    question: 'Which tools or technical skills do you feel most confident or interested in practicing?',
    options: [
      {
        label: 'A. HTML, CSS, JavaScript/TypeScript, React.js, Node.js, and REST APIs.',
        tracks: { webDev: 3, uiUx: 1 },
      },
      {
        label: 'B. Python, Pandas, NumPy, SQL queries, Excel dashboards, and PowerBI/Tableau.',
        tracks: { dataScience: 3, aiMl: 1 },
      },
      {
        label: 'C. Python, PyTorch/TensorFlow, Model Training, Scikit-Learn, and LLMs/GenAI.',
        tracks: { aiMl: 3, dataScience: 1 },
      },
      {
        label: 'D. Linux CLI, Wireshark, Nmap, Firewall configuration, and Vulnerability Scanners.',
        tracks: { cybersecurity: 3, cloudDevOps: 1 },
      },
      {
        label: 'E. Git/GitHub, Docker containers, AWS/Azure, Kubernetes, and CI/CD pipelines.',
        tracks: { cloudDevOps: 3, webDev: 1 },
      },
      {
        label: 'F. Figma, Adobe Creative Suite, Design Systems, Wireframing, and User Testing.',
        tracks: { uiUx: 3, webDev: 1 },
      },
    ],
  },
  {
    id: 4,
    title: 'Problem-Solving & Work Style',
    question: 'How do you prefer to solve problems during projects?',
    options: [
      {
        label: 'A. Writing code and immediately seeing functional visual results on screen.',
        tracks: { webDev: 3, uiUx: 2 },
      },
      {
        label: 'B. Analyzing raw numbers and charts to answer critical questions with concrete data.',
        tracks: { dataScience: 3 },
      },
      {
        label: 'C. Teaching computers to learn patterns and make autonomous, intelligent predictions.',
        tracks: { aiMl: 3 },
      },
      {
        label: 'D. Finding hidden security flaws, probing defenses, and preventing unauthorized access.',
        tracks: { cybersecurity: 3 },
      },
      {
        label: 'E. Designing highly reliable, scalable, automated, and unbreakable backend systems.',
        tracks: { cloudDevOps: 3 },
      },
      {
        label: 'F. Conducting user interviews and designing intuitive interfaces people love using.',
        tracks: { uiUx: 3 },
      },
    ],
  },
  {
    id: 5,
    title: 'Dream Role & Ideal Workplace',
    question: 'Which work environment and career path appeals to you the most?',
    options: [
      {
        label: 'A. Full-Stack / Software Developer at a fast-paced tech startup or software enterprise.',
        tracks: { webDev: 3 },
      },
      {
        label: 'B. Data Scientist or Business Analytics Consultant transforming data into insights.',
        tracks: { dataScience: 3 },
      },
      {
        label: 'C. AI Engineer or Deep Learning Researcher building next-gen intelligent applications.',
        tracks: { aiMl: 3 },
      },
      {
        label: 'D. Cyber Defense Specialist, Security Operations Analyst, or Penetration Tester.',
        tracks: { cybersecurity: 3 },
      },
      {
        label: 'E. Cloud Solutions Architect or Site Reliability Engineer (SRE) managing cloud scale.',
        tracks: { cloudDevOps: 3 },
      },
      {
        label: 'F. Product Designer or UI/UX Lead creating seamless mobile and web user experiences.',
        tracks: { uiUx: 3 },
      },
    ],
  },
];

const CAREER_PROFILES = {
  webDev: {
    key: 'webDev',
    title: 'Full-Stack Web & Mobile Developer',
    icon: '🌐',
    badge: 'High Industry Demand 🚀',
    description:
      'Design, build, and deploy full-stack web applications and mobile apps. You handle everything from responsive user interfaces to server logic, database design, and cloud APIs.',
    whyMatch:
      'You enjoy seeing immediate results, building software that users directly interact with, and combining frontend design with solid backend logic.',
    requiredSkills: [
      'HTML5, CSS3, JavaScript (ES6+)',
      'React.js, Vue, or Next.js',
      'Node.js & Express / Python / Java',
      'MongoDB, PostgreSQL, or MySQL',
      'RESTful APIs & GraphQL',
      'Git Version Control & CI/CD',
    ],
    recommendedCourses: [
      'Meta Front-End Developer Professional Certificate (Coursera)',
      'The Complete 2026 Web Development Bootcamp',
      'Full Stack Open (University of Helsinki)',
    ],
    recommendedResources: 'React Documentation, MDN Web Docs, freeCodeCamp, LeetCode',
  },
  aiMl: {
    key: 'aiMl',
    title: 'AI & Machine Learning Engineer',
    icon: '🤖',
    badge: 'Cutting-Edge Frontier ⚡',
    description:
      'Build predictive algorithms, deep neural networks, and generative AI systems. You train machine learning models to solve complex real-world classification, automation, and reasoning challenges.',
    whyMatch:
      'You have strong interest in artificial intelligence, mathematical problem-solving, and training models to autonomously learn from massive datasets.',
    requiredSkills: [
      'Python, NumPy, Pandas, Scipy',
      'Scikit-Learn, PyTorch, TensorFlow',
      'Deep Learning & Neural Networks',
      'Linear Algebra, Calculus & Statistics',
      'Model Evaluation & MLOps basics',
      'Natural Language Processing (NLP) & LLMs',
    ],
    recommendedCourses: [
      'Deep Learning Specialization by Andrew Ng (Coursera)',
      'Machine Learning Specialization (Stanford / DeepLearning.AI)',
      'Fast.ai Practical Deep Learning for Coders',
    ],
    recommendedResources: 'Papers with Code, Hugging Face Docs, Kaggle, arXiv CS.AI',
  },
  dataScience: {
    key: 'dataScience',
    title: 'Data Scientist & Analytics Specialist',
    icon: '📊',
    badge: 'Critical Strategic Role 📈',
    description:
      'Transform raw, unstructured data into actionable strategic insights. You build statistical pipelines, run predictive analytics, and design interactive dashboards for executive decisions.',
    whyMatch:
      'You are driven by numbers, data exploration, statistical analysis, and extracting hidden trends that solve real organizational problems.',
    requiredSkills: [
      'Python / R programming',
      'Advanced SQL & Relational Databases',
      'Statistical Analysis & Hypothesis Testing',
      'Data Visualization (Tableau, Power BI, Seaborn)',
      'Data Wrangling & Cleaning with Pandas',
      'Predictive Modeling & Scikit-Learn',
    ],
    recommendedCourses: [
      'Google Data Analytics Professional Certificate (Coursera)',
      'IBM Data Science Professional Certificate',
      'Statistics with Python (University of Michigan)',
    ],
    recommendedResources: 'Kaggle Datasets & Notebooks, Mode Analytics SQL Tutorial, Towards Data Science',
  },
  cybersecurity: {
    key: 'cybersecurity',
    title: 'Cybersecurity Analyst & Ethical Hacker',
    icon: '🔐',
    badge: 'Top Security & Defense 🛡️',
    description:
      'Defend corporate networks, servers, and sensitive data from cyber threats. You conduct penetration testing, vulnerability assessments, security monitoring, and incident response.',
    whyMatch:
      'You are fascinated by network defense, digital forensics, ethical hacking, and finding system vulnerabilities before malicious actors do.',
    requiredSkills: [
      'Network Architecture, TCP/IP, OSI Model',
      'Linux Administration & Bash scripting',
      'Vulnerability Scanning (Wireshark, Nmap, Metasploit)',
      'Firewalls, IDS/IPS, and SIEM tools',
      'Cryptography & Security Fundamentals',
      'Ethical Hacking & Penetration Testing',
    ],
    recommendedCourses: [
      'Google Cybersecurity Professional Certificate (Coursera)',
      'CompTIA Security+ Exam Preparation',
      'TryHackMe & Hack The Box hands-on learning labs',
    ],
    recommendedResources: 'OWASP Top 10, PortSwigger Web Security Academy, NIST Security Guidelines',
  },
  cloudDevOps: {
    key: 'cloudDevOps',
    title: 'Cloud Solutions & DevOps Engineer',
    icon: '☁️',
    badge: 'High Salary & Scale 🚀',
    description:
      'Architect, automate, and manage scalable cloud infrastructure. You bridge development and operations by building CI/CD pipelines, containerizing apps, and ensuring maximum uptime.',
    whyMatch:
      'You love automation, server reliability, Linux infrastructure, Docker containers, and building scalable cloud backbones that never crash.',
    requiredSkills: [
      'Amazon Web Services (AWS), Azure, or GCP',
      'Docker Containers & Kubernetes orchestration',
      'Infrastructure as Code (Terraform, Ansible)',
      'CI/CD Pipelines (GitHub Actions, Jenkins)',
      'Linux Server Administration & Shell Scripting',
      'Monitoring & Logging (Prometheus, Grafana)',
    ],
    recommendedCourses: [
      'AWS Certified Solutions Architect Associate (A Cloud Guru / Coursera)',
      'Docker & Kubernetes: The Practical Guide',
      'Linux Foundation Certified System Administrator (LFCS)',
    ],
    recommendedResources: 'AWS Official Documentation, DevOps Roadmap (roadmap.sh/devops), Docker Docs',
  },
  uiUx: {
    key: 'uiUx',
    title: 'UI/UX Designer & Product Specialist',
    icon: '🎨',
    badge: 'Creative & User-Centered 💡',
    description:
      'Create intuitive, engaging, and accessible user experiences for web and mobile products. You conduct user research, build wireframes, interactive prototypes, and scalable design systems.',
    whyMatch:
      'You possess strong aesthetic sensibility, empathy for end users, creative problem-solving skills, and a passion for crafting frictionless product flows.',
    requiredSkills: [
      'Figma, Adobe XD, and Sketch',
      'User Research & Usability Testing',
      'Wireframing & Interactive Prototyping',
      'Design Systems & Component Libraries',
      'Information Architecture & UX Copywriting',
      'Understanding of HTML/CSS capabilities',
    ],
    recommendedCourses: [
      'Google UX Design Professional Certificate (Coursera)',
      'Interaction Design Foundation (IxDF) Certification',
      'Figma UI UX Design Essentials (Udemy)',
    ],
    recommendedResources: 'Nielsen Norman Group (NN/g), Mobbin Design Archive, Material Design Guidelines',
  },
};

function AICareerRecommendation({ onSaveCareerGoal, setPage }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [stepError, setStepError] = useState('');
  const [quizHistory, setQuizHistory] = useState([]);

  useEffect(() => {
    if (!isAuthenticated()) return;
    let mounted = true;
    getMyQuizHistory()
      .then(data => {
        if (mounted && Array.isArray(data)) {
          setQuizHistory(data);
        }
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  function handleSelectOption(optionIndex) {
    setStepError('');
    setSelectedAnswers(prev => ({
      ...prev,
      [currentStep]: optionIndex,
    }));
  }

  async function handleNext() {
    if (selectedAnswers[currentStep] === undefined) {
      setStepError('Please select an option before continuing.');
      return;
    }
    setStepError('');
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setShowResults(true);
      if (isAuthenticated()) {
        const computed = computeRecommendations();
        const top = computed[0];
        if (top) {
          try {
            const saved = await saveQuizResult({
              primaryCareerMatch: top.title,
              matchPercentage: top.matchScore,
              secondaryMatches: JSON.stringify(computed.slice(1, 3).map(r => r.title)),
            });
            setQuizHistory(prev => [saved, ...prev]);
            setSaveSuccessMsg(`Assessment match "${top.title}" (${top.matchScore}%) saved to MySQL.`);
            setTimeout(() => setSaveSuccessMsg(''), 4500);
          } catch (err) {
            console.warn('Could not save quiz result to MySQL:', err.message);
          }
        }
      }
    }
  }

  function handlePrevious() {
    setStepError('');
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }

  function handleRetake() {
    setSelectedAnswers({});
    setCurrentStep(0);
    setShowResults(false);
    setSaveSuccessMsg('');
    setStepError('');
  }

  // Calculate scores
  function computeRecommendations() {
    const scores = {
      webDev: 0,
      aiMl: 0,
      dataScience: 0,
      cybersecurity: 0,
      cloudDevOps: 0,
      uiUx: 0,
    };

    Object.keys(selectedAnswers).forEach(qIndex => {
      const optionIndex = selectedAnswers[qIndex];
      const option = QUESTIONS[qIndex].options[optionIndex];
      if (option && option.tracks) {
        Object.keys(option.tracks).forEach(trackKey => {
          scores[trackKey] += option.tracks[trackKey];
        });
      }
    });

    const sortedTracks = Object.keys(scores).sort((a, b) => scores[b] - scores[a]);
    const topScore = scores[sortedTracks[0]] || 1;

    // Convert scores to match percentages (top is between 92% and 98%)
    const results = sortedTracks.map((trackKey, index) => {
      const rawScore = scores[trackKey];
      let percent;
      if (index === 0) {
        percent = Math.min(98, Math.max(92, Math.round((rawScore / 15) * 100) + 12));
      } else if (index === 1) {
        percent = Math.min(89, Math.max(78, Math.round((rawScore / topScore) * 88)));
      } else if (index === 2) {
        percent = Math.min(76, Math.max(68, Math.round((rawScore / topScore) * 75)));
      } else {
        percent = Math.max(50, Math.round((rawScore / topScore) * 65));
      }

      return {
        ...CAREER_PROFILES[trackKey],
        matchScore: percent,
      };
    });

    return results;
  }

  const recommendations = showResults ? computeRecommendations() : [];
  const topMatch = recommendations[0];
  const runnerUps = recommendations.slice(1, 3);

  function handleSaveGoal(careerTitle) {
    if (onSaveCareerGoal) {
      onSaveCareerGoal(careerTitle);
      setSaveSuccessMsg(`Saved "${careerTitle}" as your profile career goal.`);
      setTimeout(() => {
        setSaveSuccessMsg('');
      }, 4000);
    }
  }

  const currentQ = QUESTIONS[currentStep];

  return (
    <section className="career-section ai-quiz-section page-fade-in">
      <div className="profile-top-bar">
        <button type="button" className="btn-secondary btn-sm" onClick={() => setPage('career')}>
          <ArrowLeft size={15} /> Back to Career Guidance
        </button>
      </div>

      <AlertBanner variant="success" message={saveSuccessMsg} />

      <PageHeader
        eyebrow="Career Assessment"
        eyebrowTone="sage"
        eyebrowIcon={Compass}
        title="Career Recommendation Quiz"
        description="Answer 5 quick questions about your study interests, favorite subjects, and problem-solving style to discover your strongest role fit."
      />

      {quizHistory.length > 0 && !showResults && (
        <div style={{ marginTop: '-12px', marginBottom: '22px' }}>
          <div className="academic-subpanel" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 14px', fontSize: '13px' }}>
            <Award size={15} color="var(--primary)" />
            <span>
              Last saved assessment: <strong>{quizHistory[0].primaryCareerMatch}</strong> ({quizHistory[0].matchPercentage}% Match)
            </span>
          </div>
        </div>
      )}

      {!showResults ? (
        <div className="quiz-wrapper-card">
          <div className="quiz-progress-bar-container">
            <div className="quiz-progress-info">
              <span className="quiz-step-counter">
                Question {currentStep + 1} of {QUESTIONS.length}
              </span>
              <span className="quiz-category-tag">{currentQ.title}</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>
          </div>

          <AlertBanner variant="error" message={stepError} />

          <div className="quiz-question-box">
            <h2>{currentQ.question}</h2>
          </div>

          <div className="quiz-options-list">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedAnswers[currentStep] === idx;
              return (
                <div
                  key={idx}
                  role="button"
                  tabIndex={0}
                  className={`quiz-option-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelectOption(idx)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectOption(idx);
                    }
                  }}
                >
                  <div className="option-radio-circle">{isSelected ? '✓' : ''}</div>
                  <span className="option-text">{opt.label}</span>
                </div>
              );
            })}
          </div>

          <div className="quiz-nav-row">
            <button type="button" className="quiz-prev-btn" onClick={handlePrevious} disabled={currentStep === 0}>
              <ArrowLeft size={15} /> Previous
            </button>
            <button type="button" className="quiz-next-btn" onClick={handleNext}>
              {currentStep === QUESTIONS.length - 1 ? 'Analyze & Show My Match' : 'Next Question'} <ArrowRight size={15} />
            </button>
          </div>
        </div>
      ) : (
        <div className="quiz-results-container">
          <div className="results-hero-banner">
            <div className="results-celebrate-icon">
              <Award size={24} />
            </div>
            <h2>Your Career Analysis is Ready</h2>
            <p>Based on your responses, here is your highest-fit academic and career roadmap:</p>
          </div>

          {topMatch && (
            <div className="top-match-card">
              <div className="top-match-header">
                <div className="match-badge">Best Fit: {topMatch.matchScore}% Match</div>
                <h2 style={{ fontSize: '24px' }}>{topMatch.title}</h2>
                <span className="track-sub-badge">{topMatch.badge}</span>
              </div>

              <div className="top-match-body">
                <div className="match-detail-section">
                  <h4><BookOpen size={15} /> Role Overview</h4>
                  <p>{topMatch.description}</p>
                </div>

                <div className="match-detail-section">
                  <h4><Lightbulb size={15} /> Why This Matches Your Profile</h4>
                  <p>{topMatch.whyMatch}</p>
                </div>

                <div className="match-detail-section">
                  <h4><Code2 size={15} /> Core Skills to Master</h4>
                  <div className="tags-container">
                    {topMatch.requiredSkills.map((sk, i) => (
                      <span key={i} className="profile-tag tech-tag">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="match-detail-section">
                  <h4><GraduationCap size={15} /> Recommended Courses &amp; Certifications</h4>
                  <ul className="courses-list">
                    {topMatch.recommendedCourses.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div className="match-detail-section">
                  <h4><Link2 size={15} /> Recommended Learning Resources</h4>
                  <p className="resources-info-text">{topMatch.recommendedResources}</p>
                </div>
              </div>

              <div className="top-match-footer">
                <button type="button" className="save-goal-btn" onClick={() => handleSaveGoal(topMatch.title)}>
                  <Target size={15} /> Save as My Profile Career Goal
                </button>
                <button type="button" className="explore-resources-btn" onClick={() => setPage('resources')}>
                  <BookOpen size={15} /> Browse Learning Resources
                </button>
              </div>
            </div>
          )}

          <div className="runner-ups-section">
            <h3 className="runner-ups-heading">Alternative Strong Career Matches</h3>
            <div className="runner-ups-grid">
              {runnerUps.map((track, i) => (
                <div key={i} className="runner-up-card">
                  <div>
                    <div className="runner-up-header">
                      <div className="icon-box blue">
                        <Compass size={18} />
                      </div>
                      <div>
                        <h4 style={{ fontSize: '16px' }}>{track.title}</h4>
                        <span className="runner-match-badge">{track.matchScore}% Match</span>
                      </div>
                    </div>
                    <p className="runner-desc" style={{ marginTop: '10px' }}>{track.description}</p>
                    <div className="runner-skills" style={{ marginTop: '10px' }}>
                      <strong>Key Skills:</strong> {track.requiredSkills.slice(0, 3).join(', ')}
                    </div>
                  </div>
                  <button type="button" className="runner-save-btn btn-sm" onClick={() => handleSaveGoal(track.title)}>
                    <Target size={14} /> Set as Goal
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="results-actions-row">
            <button type="button" className="retake-quiz-btn" onClick={handleRetake}>
              <RefreshCw size={15} /> Retake Assessment
            </button>
            <button type="button" className="back-btn" onClick={() => setPage('career')}>
              <Briefcase size={15} /> Back to Career Guidance
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default AICareerRecommendation;
