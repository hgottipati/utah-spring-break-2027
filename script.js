(function () {
  const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" };

  function text(el, value) {
    if (el) el.textContent = value || "";
  }

  function applyExternal(anchor) {
    anchor.target = EXTERNAL.target;
    anchor.rel = EXTERNAL.rel;
  }

  function driveChips(drive) {
    if (!drive) return [];
    const chips = [];
    if (drive.route) chips.push(drive.route);
    if (drive.distance) chips.push(drive.distance);
    if (drive.time) chips.push(drive.time);
    return chips;
  }

  function renderHero(trip) {
    document.title = trip.title || document.title;
    text(document.getElementById("trip-title"), trip.title);
    text(document.getElementById("trip-dates"), trip.dates);
    text(document.getElementById("trip-group"), trip.group);
    text(document.getElementById("trip-description"), trip.description);
    const updated = document.getElementById("last-updated");
    text(updated, trip.lastUpdated);
    if (updated && trip.lastUpdated) updated.setAttribute("datetime", trip.lastUpdated);
    text(document.getElementById("footer-title"), trip.title);

    const hero = document.getElementById("hero-image");
    if (hero && trip.heroImage) {
      hero.src = trip.heroImage;
      hero.alt = trip.heroImageAlt || trip.title || "";
    }
  }

  const CAR_ICON = '<svg class="car-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16v2a1 1 0 0 1-1 1H3v-3l1.2-4.2A2 2 0 0 1 6.1 10h11.8a2 2 0 0 1 1.9 1.8L21 16v3h-1a1 1 0 0 1-1-1v-2H5zm1.2-5  -.7 2.4h13l-.7-2.4a.5.5 0 0 0-.5-.4H6.7a.5.5 0 0 0-.5.4zM7 18.5A1.5 1.5 0 1 0 7 15.5a1.5 1.5 0 0 0 0 3zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/></svg>';
  const PIN_ICON = '<svg class="pin-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12zm0-9.5A2.5 2.5 0 1 1 12 7a2.5 2.5 0 0 1 0 5.5z"/></svg>';

  function isDriveDay(day) {
    return Boolean(day && day.drive);
  }

  function renderOverview(trip, days) {
    const calendarCard = document.getElementById("calendar-card");
    const routeCard = document.getElementById("route-card");
    if (!calendarCard || !routeCard) return;

    const year = trip.calendarYear || 2027;
    const month = trip.calendarMonth || 4;
    const byDate = {};
    (days || []).forEach(function (day) {
      if (day.isoDate) byDate[day.isoDate] = day;
    });

    const first = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const startWeekday = first.getDay();
    const monthName = first.toLocaleString("en-US", { month: "long" });

    calendarCard.innerHTML = "";
    const calTitle = document.createElement("h3");
    calTitle.textContent = monthName + " " + year;
    calendarCard.appendChild(calTitle);

    const weekdays = document.createElement("div");
    weekdays.className = "cal-weekdays";
    ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].forEach(function (label) {
      const span = document.createElement("span");
      span.textContent = label;
      weekdays.appendChild(span);
    });
    calendarCard.appendChild(weekdays);

    const grid = document.createElement("div");
    grid.className = "cal-grid";
    for (let i = 0; i < startWeekday; i += 1) {
      const empty = document.createElement("div");
      empty.className = "cal-cell empty";
      grid.appendChild(empty);
    }
    for (let date = 1; date <= daysInMonth; date += 1) {
      const iso = year + "-" + String(month).padStart(2, "0") + "-" + String(date).padStart(2, "0");
      const day = byDate[iso];
      const cell = document.createElement(day ? "a" : "div");
      cell.className = "cal-cell" + (day ? " trip " + (isDriveDay(day) ? "drive" : "stay") : "");
      cell.textContent = String(date);
      if (day) {
        cell.href = "#" + day.id;
        cell.setAttribute("aria-label", day.date + ": " + day.title);
        const mark = document.createElement("span");
        mark.className = "mark";
        mark.innerHTML = isDriveDay(day) ? CAR_ICON : PIN_ICON;
        cell.appendChild(mark);
      }
      grid.appendChild(cell);
    }
    calendarCard.appendChild(grid);

    const legend = document.createElement("p");
    legend.className = "cal-legend";
    legend.innerHTML = '<span><i class="swatch drive"></i> Drive day</span><span><i class="swatch stay"></i> Stay / park day</span>';
    calendarCard.appendChild(legend);

    routeCard.innerHTML = "";
    const routeTitle = document.createElement("h3");
    routeTitle.textContent = "Route";
    routeCard.appendChild(routeTitle);

    const track = document.createElement("ol");
    track.className = "route-track";

    const start = document.createElement("li");
    start.className = "route-stop stay";
    start.innerHTML = '<div class="route-icon">' + PIN_ICON + '</div>';
    const startLink = document.createElement("div");
    startLink.innerHTML = "<strong>" + (trip.startPlace || "Start") + "</strong><small>Trip start</small>";
    start.appendChild(startLink);
    track.appendChild(start);

    (days || []).forEach(function (day) {
      const item = document.createElement("li");
      item.className = "route-stop" + (isDriveDay(day) ? " drive" : " stay");
      const icon = document.createElement("div");
      icon.className = "route-icon";
      icon.innerHTML = isDriveDay(day) ? CAR_ICON : PIN_ICON;
      const link = document.createElement("a");
      link.href = "#" + day.id;
      const title = document.createElement("strong");
      title.textContent = day.date + " · " + (day.place || day.title);
      const detail = document.createElement("small");
      if (isDriveDay(day)) {
        const bits = [];
        if (day.drive.route) bits.push(day.drive.route);
        if (day.drive.distance) bits.push(day.drive.distance);
        if (day.drive.time) bits.push(day.drive.time);
        detail.textContent = bits.join(" · ") || day.title;
      } else {
        detail.textContent = day.title;
      }
      link.appendChild(title);
      link.appendChild(detail);
      item.appendChild(icon);
      item.appendChild(link);
      track.appendChild(item);
    });

    routeCard.appendChild(track);
  }

  function renderReminders(reminders) {
    const list = document.getElementById("reminder-list");
    list.innerHTML = "";
    (reminders || []).forEach(function (item) {
      const li = document.createElement("li");
      if (item && typeof item === "object") {
        li.textContent = item.textBefore || item.text || "";
        if (item.link) {
          const a = document.createElement("a");
          a.href = item.link;
          a.textContent = item.linkLabel || item.link;
          applyExternal(a);
          li.appendChild(a);
        }
        if (item.textAfter) li.appendChild(document.createTextNode(item.textAfter));
      } else {
        li.textContent = item;
      }
      list.appendChild(li);
    });
  }

  function hotelBlock(hotel) {
    if (!hotel || !hotel.name) return null;
    const wrap = document.createElement("p");
    wrap.className = "hotel";
    const label = document.createElement("strong");
    label.textContent = "Hotel";
    wrap.appendChild(label);

    if (hotel.link) {
      const a = document.createElement("a");
      a.href = hotel.link;
      a.textContent = hotel.name;
      applyExternal(a);
      wrap.appendChild(a);
    } else {
      wrap.appendChild(document.createTextNode(hotel.name));
    }

    if (hotel.note) {
      wrap.appendChild(document.createElement("br"));
      wrap.appendChild(document.createTextNode(hotel.note));
    }
    return wrap;
  }

  function campingBlock(camping) {
    if (!camping) return null;
    const wrap = document.createElement("aside");
    wrap.className = "camping";
    const img = document.createElement("img");
    img.src = "images/camping.jpg";
    img.alt = "Camping near Moab";
    const p = document.createElement("p");
    p.textContent = camping;
    wrap.appendChild(img);
    wrap.appendChild(p);
    return wrap;
  }

  function renderDays(days, comments) {
    const jump = document.getElementById("day-jump");
    const list = document.getElementById("day-list");
    jump.innerHTML = "";
    list.innerHTML = "";

    (days || []).forEach(function (day) {
      const chip = document.createElement("a");
      chip.href = "#" + day.id;
      chip.textContent = day.date;
      jump.appendChild(chip);

      const step = document.createElement("div");
      step.className = "day-step" + (isDriveDay(day) ? " drive" : " stay");

      const rail = document.createElement("div");
      rail.className = "day-rail";
      const railDate = document.createElement("time");
      railDate.className = "day-rail-date";
      if (day.isoDate) railDate.setAttribute("datetime", day.isoDate);
      railDate.textContent = day.date || "";
      const icon = document.createElement("div");
      icon.className = "route-icon";
      icon.innerHTML = isDriveDay(day) ? CAR_ICON : PIN_ICON;
      icon.setAttribute("aria-hidden", "true");
      rail.appendChild(railDate);
      rail.appendChild(icon);
      step.appendChild(rail);

      const card = document.createElement("article");
      card.className = "day-card";
      card.id = day.id;

      const photo = document.createElement("div");
      photo.className = "day-photo";
      const img = document.createElement("img");
      const imageSrc = day.image || "images/placeholder-drive.svg";
      img.src = imageSrc.indexOf("placeholder-") >= 0 ? imageSrc + "?v=20261230e" : imageSrc;
      img.alt = day.imageAlt || day.title || "";
      photo.appendChild(img);
      if (day.imageHint) {
        const hint = document.createElement("p");
        hint.className = "photo-hint";
        hint.textContent = day.imageHint;
        photo.appendChild(hint);
      }

      const body = document.createElement("div");
      body.className = "day-body";

      const title = document.createElement("h3");
      title.textContent = day.title;
      body.appendChild(title);

      const chips = driveChips(day.drive);
      if (chips.length) {
        const meta = document.createElement("div");
        meta.className = "meta";
        chips.forEach(function (chipText) {
          const span = document.createElement("span");
          span.className = "chip";
          span.textContent = chipText;
          meta.appendChild(span);
        });
        body.appendChild(meta);
      }

      const hotel = hotelBlock(day.hotel);
      if (hotel) body.appendChild(hotel);

      if (day.activities && day.activities.length) {
        const ul = document.createElement("ul");
        day.activities.forEach(function (activity) {
          const li = document.createElement("li");
          li.textContent = activity;
          ul.appendChild(li);
        });
        body.appendChild(ul);
      }

      if (day.notes) {
        const notes = document.createElement("p");
        notes.className = "notes";
        notes.textContent = day.notes;
        body.appendChild(notes);
      }

      const camping = campingBlock(day.camping);
      if (camping) body.appendChild(camping);

      card.appendChild(photo);
      card.appendChild(body);
      card.appendChild(dayCommentsBlock(day, comments));
      step.appendChild(card);
      list.appendChild(step);
    });

    requestAnimationFrame(alignTimeline);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(alignTimeline);
    }
    window.addEventListener("resize", alignTimeline);
  }

  function alignTimeline() {
    document.querySelectorAll(".day-step").forEach(function (step) {
      const rail = step.querySelector(".day-rail");
      const icon = step.querySelector(".route-icon");
      if (!rail || !icon) return;
      const center = icon.offsetTop + icon.offsetHeight / 2;
      rail.style.setProperty("--icon-center", center + "px");
    });
  }

  function giscusReady(cfg) {
    return Boolean(cfg && cfg.repo && cfg.repoId && cfg.category && cfg.categoryId);
  }

  function giscusWidgetUrl(cfg, term) {
    const params = new URLSearchParams({
      origin: location.origin + location.pathname,
      repo: cfg.repo,
      repoId: cfg.repoId,
      category: cfg.category,
      categoryId: cfg.categoryId,
      mapping: "specific",
      term: term,
      strict: cfg.strict || "1",
      reactionsEnabled: cfg.reactionsEnabled || "1",
      emitMetadata: "0",
      inputPosition: cfg.inputPosition || "bottom",
      theme: cfg.theme || "light",
      lang: cfg.lang || "en"
    });
    return "https://giscus.app/" + (cfg.lang || "en") + "/widget?" + params.toString();
  }

  function mountGiscus(container, cfg, term, title) {
    if (!container || container.dataset.loaded === "1") return;
    container.dataset.loaded = "1";
    const iframe = document.createElement("iframe");
    iframe.className = "giscus-frame";
    iframe.title = title || "Comments";
    iframe.loading = "lazy";
    iframe.setAttribute("allow", "clipboard-write");
    iframe.src = giscusWidgetUrl(cfg, term);
    container.appendChild(iframe);
  }

  function setupNotice() {
    const note = document.createElement("div");
    note.className = "giscus-setup";
    note.innerHTML = "<p><strong>Comments are not connected yet.</strong> Follow the Giscus steps in README.md, then paste the repo values into <code>itinerary.json</code> under <code>comments.giscus</code> and redeploy.</p>";
    return note;
  }

  function dayCommentsBlock(day, comments) {
    const data = comments || {};
    const wrap = document.createElement("details");
    wrap.className = "day-comments";
    wrap.dataset.dayId = day.id;

    const summary = document.createElement("summary");
    summary.textContent = (data.dayHeading || "Comments for this day") + " · " + day.date;
    wrap.appendChild(summary);

    const body = document.createElement("div");
    body.className = "day-comments-body";
    const intro = document.createElement("p");
    intro.className = "day-comments-note";
    intro.textContent = data.dayIntro || "Ask a question, suggest a change, or confirm plans for this day.";
    body.appendChild(intro);

    const root = document.createElement("div");
    root.className = "day-giscus-root";
    if (!giscusReady(data.giscus)) root.appendChild(setupNotice());
    wrap.addEventListener("toggle", function () {
      if (!wrap.open) return;
      document.querySelectorAll(".day-comments[open]").forEach(function (other) {
        if (other !== wrap) other.open = false;
      });
      if (giscusReady(data.giscus)) {
        mountGiscus(root, data.giscus, "utah-2027/" + day.id, "Comments for " + day.date);
      }
    });
    body.appendChild(root);
    wrap.appendChild(body);
    return wrap;
  }

  function renderComments(comments) {
    const data = comments || {};
    text(document.getElementById("comments-heading"), data.heading || "Trip comments");
    text(document.getElementById("comments-intro"), data.intro);

    const setup = document.getElementById("giscus-setup");
    const root = document.getElementById("giscus-root");
    root.innerHTML = "";

    if (!giscusReady(data.giscus)) {
      setup.hidden = false;
      return;
    }

    setup.hidden = true;
    mountGiscus(root, data.giscus, "utah-2027/trip-general", "Trip comments");
  }

  window.addEventListener("message", function (event) {
    if (event.origin !== "https://giscus.app") return;
    if (!event.data || !event.data.giscus || !event.data.giscus.resizeHeight) return;
    document.querySelectorAll("iframe.giscus-frame").forEach(function (frame) {
      if (frame.contentWindow === event.source) {
        frame.style.height = event.data.giscus.resizeHeight + "px";
      }
    });
  });

  function showError() {
    const err = document.getElementById("load-error");
    if (err) err.hidden = false;
    text(document.getElementById("trip-description"), "The itinerary could not be loaded.");
  }

  fetch("itinerary.json", { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) throw new Error("Failed to load itinerary");
      return response.json();
    })
    .then(function (data) {
      renderHero(data.trip || {});
      renderOverview(data.trip || {}, data.days || []);
      renderDays(data.days || [], data.comments || {});
      renderReminders(data.reminders);
      renderComments(data.comments);
    })
    .catch(showError);
})();
