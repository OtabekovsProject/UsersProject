// ======================
// Global Variables
// ======================

let currentTheme = 'dark';
let fontSize = 'medium';
let fontStyle = 'poppins';
let dailyReminder = false;
let favorites = JSON.parse(localStorage.getItem('factflow_favorites')) || [];
let facts = [
  {
    id: 1,
    text: "Insonlar xotirasida joylashgan axborotni eslab qolish uchun 6 soniya kerak bo'ladi, lekin bu axborotni yo'qotish uchun atigi 0.2 soniya yetarli.",
    category: "Hayot",
    date: "2025-11-04"
  },
  {
    id: 2,
    text: "Dengizlarda 20 million tonnaga yaqin zina bor. Ularning aksariyati 19-asrda tushib qolgan kemalarda.",
    category: "Tabiat",
    date: "2025-11-03"
  },
  {
    id: 3,
    text: "Quyonlar osilib turgan odamlarni ko'rganida o'lik deb o'ylaydi. Shu sababli ular xavf ostida bo'lgan hayvonlarga o'xshatiladi.",
    category: "Hayot",
    date: "2025-11-02"
  },
  {
    id: 4,
    text: "Internetda har soniyada 60,000 tweet yuboriladi.",
    category: "Texnologiya",
    date: "2025-11-01"
  },
  {
    id: 5,
    text: "Mehmonxonalarda bepul WiFi parolini bilish uchun xonalaringiz raqamini 1000 ga ko'paytirishingiz mumkin.",
    category: "Hayot",
    date: "2025-10-31"
  },
  {
    id: 6,
    text: "Kitob o'qish miyani stressdan himoya qiladi va Alzheimer kasalligining oldini oladi.",
    category: "Fan",
    date: "2025-10-30"
  }
];

let triviaQuestions = [
  {
    question: "Insonlar xotirasida joylashgan axborotni eslab qolish uchun necha soniya kerak?",
    options: ["6 soniya", "3 soniya", "10 soniya", "1 soniya"],
    correctAnswer: 0,
    xp: 10
  },
  {
    question: "Quyonlar osilib turgan odamlarni ko'rganida nima deb o'ylaydi?",
    options: ["Ular yurib yurmayapti", "Ular o'lik", "Ular bezori", "Ular xavfli"],
    correctAnswer: 1,
    xp: 10
  }
];

let xp = parseInt(localStorage.getItem('factflow_xp')) || 0;

// ======================
// DOM Elements
// ======================

const navLinks = document.querySelectorAll('.nav-link');
const menuToggle = document.querySelector('.menu-toggle');
const navLinksContainer = document.querySelector('.nav-links');
const cursor = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');
const confettiCanvas = document.getElementById('confetti-canvas');
const confettiCtx = confettiCanvas.getContext('2d');

// ======================
// Initialize
// ======================

document.addEventListener('DOMContentLoaded', () => {
  // Set canvas size
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  
  // Initialize UI
  updateTheme();
  updateFontSize();
  updateFontStyle();
  renderFavorites();
  renderArchive();
  
  // Set up event listeners
  setupEventListeners();
  
  // Load settings from localStorage
  loadSettings();
});

// ======================
// Event Listeners
// ======================

function setupEventListeners() {
  // Navigation
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.getAttribute('data-page');
      showPage(page);
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      
      // Close mobile menu if open
      navLinksContainer.classList.remove('active');
    });
  });
  
  // Mobile menu toggle
  menuToggle.addEventListener('click', () => {
    navLinksContainer.classList.toggle('active');
  });
  
  // Custom cursor
  document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    cursorFollower.style.left = e.clientX + 'px';
    cursorFollower.style.top = e.clientY + 'px';
  });
  
  document.addEventListener('mouseenter', (e) => {
    if (e.target.classList.contains('nav-link') || 
        e.target.classList.contains('action-btn') ||
        e.target.classList.contains('theme-btn') ||
        e.target.classList.contains('trivia-option')) {
      cursor.classList.add('hover');
      cursorFollower.classList.add('hover');
    }
  }, true);
  
  document.addEventListener('mouseleave', (e) => {
    if (e.target.classList.contains('nav-link') || 
        e.target.classList.contains('action-btn') ||
        e.target.classList.contains('theme-btn') ||
        e.target.classList.contains('trivia-option')) {
      cursor.classList.remove('hover');
      cursorFollower.classList.remove('hover');
    }
  }, true);
  
  // Action buttons
  document.addEventListener('click', (e) => {
    if (e.target.closest('.like-btn')) {
      const btn = e.target.closest('.like-btn');
      animateLike(btn);
      createConfetti(e.clientX, e.clientY);
    }
    
    if (e.target.closest('.save-btn')) {
      const btn = e.target.closest('.save-btn');
      const factCard = btn.closest('.fact-card, .fact-grid-card');
      const factId = parseInt(factCard.dataset.factId) || 1;
      saveFact(factId);
      animateSave(btn);
      createConfetti(e.clientX, e.clientY);
    }
    
    if (e.target.closest('.share-btn')) {
      const btn = e.target.closest('.share-btn');
      animateShare(btn);
    }
  });
  
  // Settings
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTheme = btn.dataset.theme;
      updateTheme();
      saveSettings();
    });
  });
  
  document.getElementById('font-size').addEventListener('change', (e) => {
    fontSize = e.target.value;
    updateFontSize();
    saveSettings();
  });
  
  document.getElementById('font-style').addEventListener('change', (e) => {
    fontStyle = e.target.value;
    updateFontStyle();
    saveSettings();
  });
  
  document.getElementById('daily-reminder').addEventListener('change', (e) => {
    dailyReminder = e.target.checked;
    saveSettings();
  });
  
  // Trivia
  document.querySelectorAll('.trivia-option').forEach(option => {
    option.addEventListener('click', handleTriviaAnswer);
  });
  
  // Window resize for confetti canvas
  window.addEventListener('resize', () => {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  });
}

// ======================
// Page Navigation
// ======================

function showPage(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });
  
  // Show selected page
  document.getElementById(pageId).classList.add('active');
  
  // Special actions for certain pages
  if (pageId === 'archive') {
    renderArchive();
  } else if (pageId === 'favorites') {
    renderFavorites();
  }
}

// ======================
// Theme & Settings
// ======================

function updateTheme() {
  document.body.setAttribute('data-theme', currentTheme);
}

function updateFontSize() {
  document.body.style.fontSize = 
    fontSize === 'small' ? '14px' : 
    fontSize === 'large' ? '18px' : '16px';
}

function updateFontStyle() {
  document.body.style.fontFamily = 
    fontStyle === 'orbitron' ? 'Orbitron, sans-serif' : 'Poppins, sans-serif';
}

function saveSettings() {
  const settings = {
    theme: currentTheme,
    fontSize: fontSize,
    fontStyle: fontStyle,
    dailyReminder: dailyReminder
  };
  localStorage.setItem('factflow_settings', JSON.stringify(settings));
}

function loadSettings() {
  const settings = JSON.parse(localStorage.getItem('factflow_settings'));
  if (settings) {
    currentTheme = settings.theme || 'dark';
    fontSize = settings.fontSize || 'medium';
    fontStyle = settings.fontStyle || 'poppins';
    dailyReminder = settings.dailyReminder || false;
    
    // Update UI
    document.querySelector(`[data-theme="${currentTheme}"]`).classList.add('active');
    document.getElementById('font-size').value = fontSize;
    document.getElementById('font-style').value = fontStyle;
    document.getElementById('daily-reminder').checked = dailyReminder;
    
    // Apply settings
    updateTheme();
    updateFontSize();
    updateFontStyle();
  }
}

// ======================
// Facts Management
// ======================

function renderArchive() {
  const grid = document.querySelector('.facts-grid');
  grid.innerHTML = '';
  
  facts.forEach(fact => {
    const isFavorite = favorites.includes(fact.id);
    const card = document.createElement('div');
    card.className = 'glass-card fact-grid-card';
    card.dataset.factId = fact.id;
    card.innerHTML = `
      <div class="fact-header">
        <span class="fact-category">${fact.category}</span>
        <span class="fact-date">${formatDate(fact.date)}</span>
      </div>
      <div class="fact-content">
        <p class="fact-text">${fact.text}</p>
      </div>
      <div class="fact-actions">
        <button class="action-btn like-btn" title="Yoqtirish">
          <i class="fas fa-heart"></i> <span>0</span>
        </button>
        <button class="action-btn save-btn" title="Saqlash">
          <i class="fas fa-bookmark${isFavorite ? '' : '-o'}"></i>
        </button>
        <button class="action-btn share-btn" title="Ulashish">
          <i class="fas fa-share-alt"></i>
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function renderFavorites() {
  const container = document.querySelector('.favorites-container');
  
  if (favorites.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-heart-broken"></i>
        <h3>Sevimlilar ro'yxati bo'sh</h3>
        <p>Bosh sahifadagi faktlarni saqlash tugmasi orqali sevimlilarga qo'shing</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = '<div class="favorites-grid"></div>';
  const grid = container.querySelector('.favorites-grid');
  
  favorites.forEach(factId => {
    const fact = facts.find(f => f.id === factId);
    if (fact) {
      const card = document.createElement('div');
      card.className = 'glass-card fact-grid-card';
      card.dataset.factId = fact.id;
      card.innerHTML = `
        <div class="fact-header">
          <span class="fact-category">${fact.category}</span>
          <span class="fact-date">${formatDate(fact.date)}</span>
        </div>
        <div class="fact-content">
          <p class="fact-text">${fact.text}</p>
        </div>
        <div class="fact-actions">
          <button class="action-btn like-btn" title="Yoqtirish">
            <i class="fas fa-heart"></i> <span>0</span>
          </button>
          <button class="action-btn save-btn" title="O'chirish">
            <i class="fas fa-trash"></i>
          </button>
          <button class="action-btn share-btn" title="Ulashish">
            <i class="fas fa-share-alt"></i>
          </button>
        </div>
      `;
      grid.appendChild(card);
    }
  });
}

function saveFact(factId) {
  if (!favorites.includes(factId)) {
    favorites.push(factId);
    localStorage.setItem('factflow_favorites', JSON.stringify(favorites));
    
    // Update UI
    const saveBtns = document.querySelectorAll(`[data-fact-id="${factId}"] .save-btn i`);
    saveBtns.forEach(icon => {
      icon.classList.remove('fa-bookmark-o');
      icon.classList.add('fa-bookmark');
    });
    
    // Show notification
    showNotification('Fakt sevimlilarga qo\'shildi!');
  } else {
    // Remove from favorites
    favorites = favorites.filter(id => id !== factId);
    localStorage.setItem('factflow_favorites', JSON.stringify(favorites));
    
    // Update UI
    const saveBtns = document.querySelectorAll(`[data-fact-id="${factId}"] .save-btn i`);
    saveBtns.forEach(icon => {
      icon.classList.remove('fa-bookmark');
      icon.classList.add('fa-bookmark-o');
    });
    
    // Show notification
    showNotification('Fakt sevimlilardan o\'chirildi!');
    
    // Re-render favorites if on favorites page
    if (document.getElementById('favorites').classList.contains('active')) {
      renderFavorites();
    }
  }
}

function formatDate(dateString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('uz-UZ', options);
}

// ======================
// Animations
// ======================

function animateLike(element) {
  element.classList.add('liked');
  setTimeout(() => {
    element.classList.remove('liked');
  }, 1000);
}

function animateSave(element) {
  element.classList.add('saved');
  setTimeout(() => {
    element.classList.remove('saved');
  }, 1000);
}

function animateShare(element) {
  element.classList.add('shared');
  setTimeout(() => {
    element.classList.remove('shared');
  }, 1000);
}

// ======================
// Confetti
// ======================

function createConfetti(x, y) {
  const particles = [];
  const particleCount = 50;
  
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: x,
      y: y,
      radius: Math.random() * 3 + 1,
      color: `hsl(${Math.random() * 360}, 100%, 50%)`,
      velocity: {
        x: (Math.random() - 0.5) * 10,
        y: (Math.random() - 0.5) * 10 - 8
      },
      gravity: 0.1,
      friction: 0.98,
      opacity: 1
    });
  }
  
  function animate() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    
    let activeParticles = 0;
    
    particles.forEach(p => {
      p.velocity.y += p.gravity;
      p.velocity.x *= p.friction;
      p.velocity.y *= p.friction;
      
      p.x += p.velocity.x;
      p.y += p.velocity.y;
      
      p.opacity -= 0.01;
      
      if (p.opacity > 0) {
        activeParticles++;
        confettiCtx.beginPath();
        confettiCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        confettiCtx.fillStyle = p.color;
        confettiCtx.globalAlpha = p.opacity;
        confettiCtx.fill();
      }
    });
    
    confettiCtx.globalAlpha = 1;
    
    if (activeParticles > 0) {
      requestAnimationFrame(animate);
    } else {
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }
  
  animate();
}

// ======================
// Trivia
// ======================

function handleTriviaAnswer(e) {
  const option = e.target;
  const triviaCard = option.closest('.trivia-card');
  const questionIndex = Array.from(document.querySelectorAll('.trivia-card')).indexOf(triviaCard);
  const question = triviaQuestions[questionIndex];
  
  // Disable all options
  const options = triviaCard.querySelectorAll('.trivia-option');
  options.forEach(opt => {
    opt.disabled = true;
    opt.classList.remove('correct', 'incorrect');
  });
  
  // Check answer
  const selectedIndex = Array.from(options).indexOf(option);
  const isCorrect = selectedIndex === question.correctAnswer;
  
  // Style options
  option.classList.add(isCorrect ? 'correct' : 'incorrect');
  if (!isCorrect) {
    options[question.correctAnswer].classList.add('correct');
  }
  
  // Show feedback
  const feedback = triviaCard.querySelector('.trivia-feedback');
  feedback.textContent = isCorrect ? 
    "To'g'ri javob! Ajoyib!" : 
    "Noto'g'ri javob. Keyingi safar yaxshiroq bo'ladi!";
  feedback.style.color = isCorrect ? '#00BB88' : '#ff6b6b';
  
  // Award XP if correct
  if (isCorrect) {
    xp += question.xp;
    localStorage.setItem('factflow_xp', xp);
    
    const xpReward = triviaCard.querySelector('.xp-reward');
    xpReward.textContent = `+${question.xp} XP`;
    xpReward.classList.add('show');
    
    setTimeout(() => {
      xpReward.classList.remove('show');
    }, 2000);
  }
}

// ======================
// Notifications
// ======================

function showNotification(message) {
  // Remove existing notifications
  const existing = document.querySelector('.notification');
  if (existing) existing.remove();
  
  // Create notification
  const notification = document.createElement('div');
  notification.className = 'notification glass-card';
  notification.textContent = message;
  
  // Style notification
  Object.assign(notification.style, {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    padding: '15px 25px',
    borderRadius: '20px',
    background: 'rgba(10, 10, 15, 0.8)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(0, 198, 255, 0.4)',
    color: '#fff',
    zIndex: '10000',
    transform: 'translateY(100px)',
    opacity: '0',
    transition: 'all 0.3s ease',
    fontFamily: "'Poppins', sans-serif"
  });
  
  document.body.appendChild(notification);
  
  // Animate in
  setTimeout(() => {
    notification.style.transform = 'translateY(0)';
    notification.style.opacity = '1';
  }, 10);
  
  // Remove after delay
  setTimeout(() => {
    notification.style.transform = 'translateY(100px)';
    notification.style.opacity = '0';
    
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}