(function(){
  "use strict";
  document.addEventListener("DOMContentLoaded", function(){
    const body = document.getElementById("admin-users-body");
    const searchForm = document.getElementById("admin-search-form");
    const searchInput = document.getElementById("admin-search-input");
    const clearButton = document.getElementById("admin-clear-search");
    const count = document.getElementById("admin-user-count");
    const resultsLabel = document.getElementById("admin-results-label");
    if (!body || !searchForm || !searchInput) return;

    const storageKey = "ronixAdminDemoUsersV1";
    const sampleUsers = [
      {id:1, name:"Dyler", status:1, admin:1},
      {id:2, name:"RainwayAdmin", status:1, admin:1},
      {id:3, name:"PixelPilot", status:1, admin:0},
      {id:4, name:"BuilderBee", status:1, admin:0},
      {id:5, name:"RetroGamer", status:0, admin:0},
      {id:6, name:"SkyCreator", status:1, admin:1}
    ];
    const protectedIds = [1, 2];
    let users = sampleUsers;

    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every(function(user){
          return user && Number.isInteger(user.id) && typeof user.name === "string" &&
            (user.status === 0 || user.status === 1) && (user.admin === 0 || user.admin === 1);
        })) users = parsed;
      }
    } catch (error) {
      users = sampleUsers;
    }

    function save(){
      try {
        localStorage.setItem(storageKey, JSON.stringify(users));
      } catch (error) {
        window.alert("Your browser could not save this demo change.");
      }
    }

    function makeElement(tag, className, text){
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (text !== undefined) element.textContent = text;
      return element;
    }

    function makeAction(label, className, callback){
      const button = makeElement("button", "admin-action " + className, label);
      button.type = "button";
      button.addEventListener("click", callback);
      return button;
    }

    function render(){
      const query = searchInput.value.trim().toLowerCase();
      const visible = users.filter(function(user){
        return !query || user.name.toLowerCase().includes(query) || String(user.id) === query;
      });
      body.replaceChildren();
      count.textContent = users.length + (users.length === 1 ? " user" : " users");
      resultsLabel.textContent = query
        ? "Showing " + visible.length + " result(s) for “" + searchInput.value.trim() + "”"
        : "Showing all demo users";

      if (!visible.length) {
        const row = makeElement("tr");
        const cell = makeElement("td", "admin-empty", "Player not found. Try searching again!");
        cell.colSpan = 5;
        row.appendChild(cell);
        body.appendChild(row);
        return;
      }

      visible.forEach(function(user){
        const row = makeElement("tr");
        row.appendChild(makeElement("td", "", String(user.id)));

        const nameCell = makeElement("td");
        nameCell.appendChild(makeElement("span", "admin-user-name", user.name));
        if (protectedIds.includes(user.id)) {
          nameCell.appendChild(makeElement("small", "admin-user-sub", "Protected account"));
        }
        row.appendChild(nameCell);

        const statusCell = makeElement("td");
        statusCell.appendChild(makeElement("span",
          "admin-status " + (user.status === 1 ? "admin-status-active" : "admin-status-banned"),
          user.status === 1 ? "Active" : "Banned"));
        row.appendChild(statusCell);

        const roleCell = makeElement("td");
        roleCell.appendChild(makeElement("span",
          "admin-role " + (user.admin === 1 ? "is-admin" : ""),
          user.admin === 1 ? "Admin" : "Player"));
        row.appendChild(roleCell);

        const actionCell = makeElement("td");
        const actions = makeElement("div", "admin-actions");
        if (protectedIds.includes(user.id)) {
          actions.appendChild(makeElement("span", "admin-protected", "Protected account"));
        } else if (user.status === 0) {
          actions.appendChild(makeAction("Unban user", "admin-action-unban", function(){
            user.status = 1;
            save();
            render();
          }));
        } else {
          actions.appendChild(makeAction("Ban user", "admin-action-ban", function(){
            if (!window.confirm("Ban " + user.name + " in this local demo?")) return;
            user.status = 0;
            user.admin = 0;
            save();
            render();
          }));
          if (user.admin === 0) {
            actions.appendChild(makeAction("Promote to admin", "admin-action-promote", function(){
              user.admin = 1;
              save();
              render();
            }));
          } else {
            actions.appendChild(makeAction("Demote from admin", "admin-action-demote", function(){
              if (!window.confirm("Remove admin status from " + user.name + " in this local demo?")) return;
              user.admin = 0;
              save();
              render();
            }));
          }
        }
        actionCell.appendChild(actions);
        row.appendChild(actionCell);
        body.appendChild(row);
      });
    }

    searchForm.addEventListener("submit", function(event){
      event.preventDefault();
      render();
    });
    searchInput.addEventListener("input", render);
    clearButton.addEventListener("click", function(){
      searchInput.value = "";
      render();
      searchInput.focus();
    });

    render();
  });
})();