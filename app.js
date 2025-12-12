// Main Application Module

// DOM Elements
const loginContainer = document.getElementById("loginContainer");
const profileContainer = document.getElementById("profileContainer");
const loginForm = document.getElementById("loginForm");
const logoutBtn = document.getElementById("logoutBtn");
const loginError = document.getElementById("loginError");

// Event Listeners
loginForm.addEventListener("submit", handleLogin);
logoutBtn.addEventListener("click", handleLogout);

/**
 * Handle login form submission
 */
async function handleLogin(e) {
  e.preventDefault();

  const credential = document.getElementById("credential").value;
  const password = document.getElementById("password").value;

  // Clear previous errors
  loginError.style.display = "none";
  loginError.textContent = "";

  try {
    // Show loading state
    const submitBtn = loginForm.querySelector("button");
    submitBtn.textContent = "Signing in...";
    submitBtn.disabled = true;

    // Attempt login
    await login(credential, password);

    // Load profile data
    await loadProfileData();

    // Switch to profile view
    loginContainer.style.display = "none";
    profileContainer.style.display = "block";

    // Reset form and button
    loginForm.reset();
    submitBtn.textContent = "Sign In";
    submitBtn.disabled = false;
  } catch (error) {
    // Show error message
    loginError.textContent = error.message || "Login failed. Please try again.";
    loginError.style.display = "block";

    // Reset button
    const submitBtn = loginForm.querySelector("button");
    submitBtn.textContent = "Sign In";
    submitBtn.disabled = false;
  }
}

/**
 * Handle logout
 */
function handleLogout() {
  logout();
  loginContainer.style.display = "flex";
  profileContainer.style.display = "none";
  loginForm.reset();
  loginError.style.display = "none";
  submitBtn.textContent = "Sign In";
  submitBtn.disabled = false;
}

/**
 * Load and display profile data
 */
async function loadProfileData() {
  try {
    // First get user info to get userId
    const userInfo = await getUserInfo();

    // Fetch remaining data in parallel
    const [totalXP, grades, results, auditRatio, xpTransactions, skillsData] =
      await Promise.all([
        getTotalXP(),
        getUserGrades(),
        getProjectResults(),
        getAuditRatio(),
        getXPOverTime(),
        getUserSkills(userInfo ? userInfo.id : null),
      ]);

    // Update user info
    if (userInfo) {
      document.getElementById("userLogin").textContent = userInfo.login || "-";
    }

    document.getElementById("totalXP").textContent = formatNumber(totalXP);

    // Display top 3 skills from transactions (aggregated by type)
    if (skillsData.userSkills && skillsData.userSkills.length > 0) {
      // Group skills by name and sum amounts
      const skillsMap = {};
      skillsData.userSkills.forEach((skill) => {
        if (!skillsMap[skill.skillName]) {
          skillsMap[skill.skillName] = 0;
        }
        skillsMap[skill.skillName] += skill.skillLevel;
      });

      // Convert to array, sort by total amount, and get top 3
      const topSkills = Object.entries(skillsMap)
        .map(([name, total]) => ({ name, total }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 3);

      const skillsText = topSkills.map((s) => s.name).join(", ");
      document.getElementById("topSkills").textContent = skillsText || "-";
    } else {
      document.getElementById("topSkills").textContent = "-";
    }

    // Format audit ratio
    document.getElementById("auditRatio").textContent =
      auditRatio.toFixed(2) || "-";

    // Draw charts
    if (xpTransactions.length > 0) {
      drawXPChart("xpChart", xpTransactions);
    }

    if (skillsData.userSkills && skillsData.userSkills.length > 0) {
      drawSkillsChart("skillsChart", skillsData.userSkills);
    }

    if (auditRatio > 0) {
      drawAuditRatioChart("auditRatioChart", auditRatio);
    }

    console.log("Profile data loaded successfully");
  } catch (error) {
    console.error("Error loading profile data:", error);
    alert("Error loading profile data. Please refresh the page.");
  }
}

/**
 * Format large numbers (utility)
 */
function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

/**
 * Check if user is already logged in
 */
function initializeApp() {
  if (isAuthenticated()) {
    // Show profile page
    loginContainer.style.display = "none";
    profileContainer.style.display = "block";
    loadProfileData();
  } else {
    // Show login page
    loginContainer.style.display = "flex";
    profileContainer.style.display = "none";
  }
}

// Initialize app on load
document.addEventListener("DOMContentLoaded", initializeApp);
