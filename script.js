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
  // RONIX Builders Club selection (saved in this browser only; no payment or account backend).
  const membershipKey = "ronixBuildersClubTier";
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
      joinStatus.textContent = savedTier === "free"
        ? "Free membership selected. No Builders Club badge is shown."
        : tierLabels[savedTier] + " is active. Its badge will appear beside Hello, Dyler! on your homepage in this browser.";
    }
    joinButtons.forEach(function(button){
      button.addEventListener("click", function(){
        const tier = button.dataset.bcTier;
        if (!validTiers.includes(tier)) return;
        if (!saveMembership(tier)) {
          if (joinStatus) joinStatus.textContent = "Your browser blocked saving this selection. Check your browser storage settings.";
          return;
        }
        updateJoinButtons(tier);
        if (joinStatus) {
          joinStatus.textContent = tier === "free"
            ? "Free membership selected. No Builders Club badge is shown."
            : "You joined " + tierLabels[tier] + "! Your badge will appear beside Hello, Dyler! on the homepage in this browser.";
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