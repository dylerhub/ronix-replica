document.addEventListener("DOMContentLoaded",function(){
  const menuButton=document.querySelector(".menu-toggle");
  const sideMenu=document.querySelector(".sidebar");
  if(menuButton&&sideMenu){
    menuButton.addEventListener("click",function(event){
      event.stopPropagation();
      const isOpen=sideMenu.classList.toggle("menu-open");
      menuButton.setAttribute("aria-expanded",String(isOpen));
      menuButton.setAttribute("aria-label",isOpen?"Close navigation menu":"Open navigation menu");
    });
    document.addEventListener("click",function(event){
      if(!sideMenu.contains(event.target)&&!menuButton.contains(event.target)){
        sideMenu.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded","false");
        menuButton.setAttribute("aria-label","Open navigation menu");
      }
    });
    document.addEventListener("keydown",function(event){
      if(event.key==="Escape"){
        sideMenu.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded","false");
        menuButton.setAttribute("aria-label","Open navigation menu");
      }
    });
  }

  document.querySelectorAll('a[href="#"]').forEach(function(link){
    link.addEventListener("click",function(event){event.preventDefault();});
  });

  // Shared announcement service: all visitors load the same server-side message.
  const announcementApiUrl = "https://rainway-source.onrender.com/api/announcements";
  function displayRonixAnnouncement(message){
    let banner = document.getElementById("ronix-announcement-banner");
    const cleanMessage = typeof message === "string" ? message.trim() : "";
    if (!cleanMessage) {
      if (banner) banner.remove();
      return;
    }
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "ronix-announcement-banner";
      banner.setAttribute("role", "status");
      banner.setAttribute("aria-live", "polite");
      document.body.appendChild(banner);
    }
    banner.textContent = cleanMessage;
  }
  async function renderRonixAnnouncement(){
    try {
      const response = await fetch(announcementApiUrl, {method:"GET",cache:"no-store"});
      if (!response.ok) throw new Error("Announcement service unavailable");
      const data = await response.json();
      displayRonixAnnouncement(data.message);
      try {
        if (data.message) localStorage.setItem("ronixSiteAnnouncement", data.message);
        else localStorage.removeItem("ronixSiteAnnouncement");
      } catch (storageError) {}
    } catch (error) {
      // Keep the last successful copy visible while the backend starts up.
      try {
        displayRonixAnnouncement(localStorage.getItem("ronixSiteAnnouncement") || "");
      } catch (storageError) {}
    }
  }
  renderRonixAnnouncement();
  window.renderRonixAnnouncement = renderRonixAnnouncement;
  window.addEventListener("ronix-announcement-change", renderRonixAnnouncement);
  window.addEventListener("storage", function(event){
    if (event.key === "ronixSiteAnnouncement" || event.key === null) renderRonixAnnouncement();
  });
  window.setInterval(renderRonixAnnouncement, 10000);

  // RONIX Builders Club membership and one-time signing bonus.
  // Saved in this browser only; this demo has no server-side account or currency system.
  const membershipKey = "ronixBuildersClubTier";
  const balanceKey = "ronixRobuxBalance";
  const bonusKey = "ronixBuildersClubSigningBonusClaimed";
  const validTiers = ["free", "classic", "turbo", "outrageous"];
  const tierLabels = {
    free: "Free",
    classic: "Classic Builders Club",
    turbo: "Turbo Builders Club",
    outrageous: "Outrageous Builders Club"
  };

  function readMembership(){
    try {
      const saved = localStorage.getItem(membershipKey);
      return validTiers.includes(saved) ? saved : "";
    } catch (error) {
      return "";
    }
  }

  function saveMembership(tier){
    try {
      localStorage.setItem(membershipKey, tier);
      return true;
    } catch (error) {
      return false;
    }
  }

  function readRobuxBalance(){
    try {
      const saved = Number(localStorage.getItem(balanceKey));
      return Number.isFinite(saved) && saved >= 0 ? Math.floor(saved) : 0;
    } catch (error) {
      return 0;
    }
  }

  function renderRobuxBalance(){
    const balance = readRobuxBalance();
    document.querySelectorAll(".robux-amount").forEach(function(element){
      element.textContent = balance.toLocaleString("en-US");
    });
  }

  // Admin-granted profile badges are shared across replica pages in this browser.
  function renderAdminBadges(){
    let adminState = {};
    try {
      const saved = localStorage.getItem("ronixScreenshotAdminDemoV1");
      if (saved) adminState = JSON.parse(saved) || {};
    } catch (error) {
      adminState = {};
    }
    const verifiedBadge = document.getElementById("verified-badge");
    const creatorBadge = document.getElementById("creator-badge");
    if (verifiedBadge) verifiedBadge.style.display = adminState.verified === true ? "inline-block" : "none";
    if (creatorBadge) creatorBadge.style.display = adminState.starred === true ? "inline-block" : "none";
  }

  function signingBonusClaimed(){
    try {
      return localStorage.getItem(bonusKey) === "true";
    } catch (error) {
      return false;
    }
  }

  function awardSigningBonus(){
    if (signingBonusClaimed()) return false;
    try {
      const nextBalance = readRobuxBalance() + 100;
      localStorage.setItem(balanceKey, String(nextBalance));
      localStorage.setItem(bonusKey, "true");
      renderRobuxBalance();
      return true;
    } catch (error) {
      return false;
    }
  }

  function renderMembershipBadge(){
    const slot = document.getElementById("active-membership-badge");
    if (!slot) return;
    const tier = readMembership();
    slot.replaceChildren();
    if (!tier || tier === "free") return;
    const badge = document.createElement("span");
    badge.className = "membership-badge membership-" + tier;
    badge.setAttribute("role", "img");
    badge.setAttribute("aria-label", tierLabels[tier]);
    badge.title = tierLabels[tier];
    badge.textContent = "♛";
    slot.appendChild(badge);
  }

  renderRobuxBalance();
  renderAdminBadges();

  // Existing non-Free memberships from the previous version receive the newly
  // implemented bonus once, so an already-joined member is not missed.
  const initialMembership = readMembership();
  const migratedBonusAwarded = initialMembership && initialMembership !== "free"
    ? awardSigningBonus()
    : false;

  renderMembershipBadge();

  const joinButtons = document.querySelectorAll(".bc-join-btn");
  const joinStatus = document.getElementById("bc-join-status");
  function updateJoinButtons(activeTier){
    joinButtons.forEach(function(button){
      const tier = button.dataset.bcTier;
      const selected = tier === activeTier;
      button.classList.toggle("is-active", selected);
      button.textContent = selected ? (tier === "free" ? "Selected" : "Active") : (tier === "free" ? "Select Free" : "Join Free");
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  if (joinButtons.length) {
    const savedTier = readMembership();
    updateJoinButtons(savedTier);
    if (savedTier && joinStatus) {
      if (savedTier === "free") {
        joinStatus.textContent = "Free membership selected. You are already in a club.";
      } else {
        joinStatus.textContent = tierLabels[savedTier] + " is active. " +
          (migratedBonusAwarded
            ? "Your one-time R$100 signing bonus has been added. "
            : "") +
          "Your badge appears beside Hello, Dyler! on your homepage in this browser.";
      }
    }

    joinButtons.forEach(function(button){
      button.addEventListener("click", function(){
        const tier = button.dataset.bcTier;
        if (!validTiers.includes(tier)) return;

        const existingTier = readMembership();
        if (existingTier) {
          if (joinStatus) joinStatus.textContent = "Your already In a club";
          return;
        }

        if (!saveMembership(tier)) {
          if (joinStatus) joinStatus.textContent = "Your browser blocked saving this selection. Check your browser storage settings.";
          return;
        }

        updateJoinButtons(tier);
        let bonusMessage = "";
        if (tier !== "free") {
          if (awardSigningBonus()) {
            bonusMessage = " You received your one-time R$100 signing bonus!";
          } else if (!signingBonusClaimed()) {
            bonusMessage = " Your membership was saved, but the Robux bonus could not be saved by this browser.";
          }
        }

        if (joinStatus) {
          joinStatus.textContent = tier === "free"
            ? "Free membership selected. You are now in a club."
            : "You joined " + tierLabels[tier] + "!" + bonusMessage +
              " Your badge will appear beside Hello, Dyler! on the homepage in this browser.";
        }
      });
    });
  }

  const searchButton=document.querySelector(".search button");
  const searchInput=document.querySelector(".search input");
  if(searchButton&&searchInput){
    searchButton.addEventListener("click",function(){
      const query=searchInput.value.trim();
      if(query) alert("RONIX search will be connected when search is implemented.");
    });
    searchInput.addEventListener("keydown",function(event){
      if(event.key==="Enter"&&searchInput.value.trim()) searchButton.click();
    });
  }
});