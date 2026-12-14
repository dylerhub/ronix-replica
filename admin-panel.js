(function(){
  "use strict";
  document.addEventListener("DOMContentLoaded", function(){
    const unlockForm = document.getElementById("admin-unlock-form");
    const unlockMessage = document.getElementById("admin-unlock-message");
    const announcementForm = document.getElementById("admin-announcement-form");
    const announcementInput = document.getElementById("admin-announcement");
    const announcementPreview = document.getElementById("admin-announcement-preview");
    const catalogForm = document.getElementById("admin-catalog-form");
    const catalogFeedback = document.getElementById("admin-catalog-feedback");
    const catalogPreview = document.getElementById("admin-catalog-preview");
    const userList = document.getElementById("admin-user-list");
    if (!userList) return;

    const stateKey = "ronixScreenshotAdminDemoV1";
    const initial = {verified:false,starred:false,banned:false,announcement:"",items:[]};
    let state = initial;
    let adminSessionKey = "";
    try {
      const stored = localStorage.getItem(stateKey);
      if (stored) state = Object.assign({}, initial, JSON.parse(stored));
    } catch (error) {
      state = Object.assign({}, initial);
    }
    function save(){
      try { localStorage.setItem(stateKey, JSON.stringify(state)); }
      catch(error) { window.alert("This browser could not save the demo changes."); }
    }

    const robuxKey = "ronixRobuxBalance";
    function readRobuxBalance(){
      try {
        const value = Number(localStorage.getItem(robuxKey) || "0");
        return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
      } catch (error) {
        return 0;
      }
    }
    function renderRobuxBalance(){
      const balance = readRobuxBalance();
      document.querySelectorAll(".robux-amount").forEach(function(element){
        element.textContent = balance.toLocaleString("en-US");
      });
      return balance;
    }
    function el(tag, className, content){
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (content !== undefined) node.textContent = content;
      return node;
    }
    function action(label, className, run){
      const button = el("button", className, label);
      button.type = "button";
      button.addEventListener("click", run);
      return button;
    }
    function renderUser(){
      userList.replaceChildren();
      const card = el("article","admin-user-card");
      const top = el("div","admin-user-top");
      top.appendChild(el("div","admin-user-name","Dyler"));
      const upperActions = el("div","admin-user-top-actions");

      const giveVerified = action("Give Verified Checkmark","admin-outline-button",function(){
        state.verified = true; save(); renderUser();
      });
      giveVerified.disabled = state.verified === true;
      upperActions.appendChild(giveVerified);

      const deleteVerified = action("Delete Verified Checkmark","admin-outline-button",function(){
        state.verified = false; save(); renderUser();
      });
      deleteVerified.disabled = state.verified !== true;
      upperActions.appendChild(deleteVerified);

      const giveStar = action("Give Star Creator","admin-outline-button",function(){
        state.starred = true; save(); renderUser();
      });
      giveStar.disabled = state.starred === true;
      upperActions.appendChild(giveStar);

      const deleteStar = action("Delete Star Creator","admin-outline-button",function(){
        state.starred = false; save(); renderUser();
      });
      deleteStar.disabled = state.starred !== true;
      upperActions.appendChild(deleteStar);

      top.appendChild(upperActions);
      card.appendChild(top);
      card.appendChild(el("div","admin-user-divider"));

      const lowerActions = el("div","admin-user-bottom-actions");
      lowerActions.appendChild(action(state.banned ? "Unban" : "Ban","admin-ban-button",function(){
        state.banned = !state.banned; save(); renderUser();
      }));
      lowerActions.appendChild(action("+100 Robux","admin-outline-button",function(){
        try {
          const nextBalance = readRobuxBalance() + 100;
          localStorage.setItem(robuxKey, String(nextBalance));
          renderRobuxBalance();
          renderUser();
        } catch (error) {
          window.alert("Your browser could not save the Robux balance.");
        }
      }));
      card.appendChild(lowerActions);

      const feedback = [];
      if (state.verified) feedback.push("Verified checkmark active");
      if (state.starred) feedback.push("Star Creator active");
      if (state.banned) feedback.push("Banned");
      feedback.push("Robux balance: " + readRobuxBalance().toLocaleString("en-US"));
      card.appendChild(el("div","admin-user-feedback",feedback.join(" · ")));
      userList.appendChild(card);
    }

    if (unlockForm) unlockForm.addEventListener("submit",async function(event){
      event.preventDefault();
      const field = document.getElementById("admin-password");
      const button = unlockForm.querySelector("button[type='submit']");
      const enteredKey = field ? field.value : "";
      if (field) field.value = "";

      if (!enteredKey) {
        if (unlockMessage) unlockMessage.textContent = "Enter the admin key to continue.";
        return;
      }

      try {
        if (!window.crypto || !window.crypto.subtle || !window.TextEncoder) {
          throw new Error("Secure key checking is unavailable in this browser.");
        }
        const bytes = new TextEncoder().encode(enteredKey);
        const digest = await window.crypto.subtle.digest("SHA-256", bytes);
        const hash = Array.from(new Uint8Array(digest), function(byte){
          return byte.toString(16).padStart(2, "0");
        }).join("");
        const acceptedHash = "c9a49fdc0a4c1e27c08f8377aa96f2a64da5d6e33482ed90a7bde90db233f258";

        if (hash !== acceptedHash) {
          if (unlockMessage) unlockMessage.textContent = "Incorrect key. Access denied.";
          return;
        }

        adminSessionKey = enteredKey;
        document.body.classList.remove("admin-locked");
        document.body.classList.add("admin-unlocked");
        if (unlockMessage) unlockMessage.textContent = "Access granted. Admin panel unlocked for this visit.";
        if (field) {
          field.disabled = true;
          field.setAttribute("aria-label", "Admin panel unlocked");
        }
        if (button) {
          button.disabled = true;
          button.textContent = "Unlocked";
        }
      } catch (error) {
        if (unlockMessage) unlockMessage.textContent = error.message || "Could not check the key. Please use the HTTPS website.";
      }
    });

    const announcementKey = "ronixSiteAnnouncement";
    const announcementApiUrl = "https://rainway-source.onrender.com/api/announcements";

    async function loadCurrentAnnouncement(){
      try {
        const response = await fetch(announcementApiUrl, {method:"GET",cache:"no-store"});
        if (!response.ok) throw new Error("Could not load announcement.");
        const data = await response.json();
        const current = typeof data.message === "string" ? data.message : "";
        if (announcementInput) announcementInput.value = current;
        if (announcementPreview) {
          announcementPreview.textContent = current ? "Current announcement: " + current : "No active announcement.";
        }
        try {
          if (current) localStorage.setItem(announcementKey,current);
          else localStorage.removeItem(announcementKey);
        } catch (storageError) {}
      } catch (error) {
        if (announcementPreview) announcementPreview.textContent = "The shared announcement service is not responding yet.";
      }
    }
    loadCurrentAnnouncement();

    if (announcementForm) announcementForm.addEventListener("submit",async function(event){
      event.preventDefault();
      if (!adminSessionKey) {
        if (announcementPreview) announcementPreview.textContent = "Unlock the Admin Panel before posting.";
        return;
      }
      const message = announcementInput.value.trim();
      if (!message) {
        if (announcementPreview) announcementPreview.textContent = "Type an announcement first, or delete the current one.";
        return;
      }
      try {
        const response = await fetch(announcementApiUrl,{
          method:"POST",
          headers:{
            "Content-Type":"application/json",
            "X-RONIX-ADMIN-KEY":adminSessionKey
          },
          body:JSON.stringify({message:message})
        });
        if (!response.ok) {
          if (response.status === 403) throw new Error("The server rejected the key. Set the matching RONIX_ADMIN_KEY in Render.");
          throw new Error("Announcement publish failed (HTTP " + response.status + ").");
        }
        const data = await response.json();
        state.announcement = data.message || message;
        save();
        try { localStorage.setItem(announcementKey,state.announcement); } catch (storageError) {}
        window.dispatchEvent(new Event("ronix-announcement-change"));
        if (announcementPreview) announcementPreview.textContent = "Published for everyone. Visitors will see the update within about 10 seconds.";
      } catch (error) {
        if (announcementPreview) announcementPreview.textContent = error.message || "Could not publish. Check whether Rainway is online.";
      }
    });

    const deleteAnnouncementButton = document.getElementById("admin-delete-announcement");
    if (deleteAnnouncementButton) deleteAnnouncementButton.addEventListener("click",async function(){
      if (!adminSessionKey) {
        if (announcementPreview) announcementPreview.textContent = "Unlock the Admin Panel before deleting.";
        return;
      }
      if (!window.confirm("Delete the announcement for everyone?")) return;
      try {
        const response = await fetch(announcementApiUrl,{
          method:"DELETE",
          headers:{"X-RONIX-ADMIN-KEY":adminSessionKey}
        });
        if (!response.ok) {
          if (response.status === 403) throw new Error("The server rejected the key. Check RONIX_ADMIN_KEY in Render.");
          throw new Error("Announcement delete failed (HTTP " + response.status + ").");
        }
        state.announcement = "";
        save();
        if (announcementInput) announcementInput.value = "";
        try { localStorage.removeItem(announcementKey); } catch (storageError) {}
        window.dispatchEvent(new Event("ronix-announcement-change"));
        if (announcementPreview) announcementPreview.textContent = "Announcement deleted for everyone.";
      } catch (error) {
        if (announcementPreview) announcementPreview.textContent = error.message || "Could not delete. Check whether Rainway is online.";
      }
    });

    if (catalogForm) catalogForm.addEventListener("submit",function(event){
      event.preventDefault();
      const item = {
        name:document.getElementById("catalog-name").value.trim(),
        type:document.getElementById("catalog-type").value,
        theme:document.getElementById("catalog-theme").value,
        price:document.getElementById("catalog-price").value,
        oldPrice:document.getElementById("catalog-old-price").value,
        limited:document.getElementById("catalog-limited").checked,
        description:document.getElementById("catalog-description").value.trim()
      };
      if (!item.name || item.price === "") return;
      state.items.push(item);
      save();
      catalogFeedback.textContent = "Demo item added: " + item.name;
      catalogPreview.hidden = false;
      catalogPreview.replaceChildren();
      const title = el("strong","",item.name);
      catalogPreview.appendChild(title);
      catalogPreview.appendChild(document.createTextNode(" · " + item.type + " · " + item.theme + " · " + item.price + " Robux"));
      if (item.oldPrice) catalogPreview.appendChild(document.createTextNode(" · Was " + item.oldPrice + " Robux"));
      if (item.limited) catalogPreview.appendChild(document.createTextNode(" · Limited edition"));
      if (item.description) catalogPreview.appendChild(document.createTextNode(" · " + item.description));
      catalogForm.reset();
    });

    renderUser();
  });
})();