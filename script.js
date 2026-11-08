const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );

    menuToggle.setAttribute(
      "aria-label",
      isOpen
        ? "Close navigation menu"
        : "Open navigation menu"
    );
  });

  navLinks.querySelectorAll("a, button").forEach((item) => {
    item.addEventListener("click", () => {
      navLinks.classList.remove("open");

      if (menuToggle) {
        menuToggle.setAttribute(
          "aria-expanded",
          "false"
        );

        menuToggle.setAttribute(
          "aria-label",
          "Open navigation menu"
        );
      }
    });
  });
}


/* =========================
   Current Year
========================= */

const yearElement =
  document.getElementById("year");

if (yearElement) {
  yearElement.textContent =
    new Date().getFullYear();
}


/* =========================
   Authentication
========================= */

const authModal =
  document.getElementById("authModal");

const authClose =
  document.getElementById("authClose");

const authForm =
  document.getElementById("authForm");

const authTitle =
  document.getElementById("authTitle");

const authSubtitle =
  document.getElementById("authSubtitle");

const authSubmit =
  document.getElementById("authSubmit");

const authSwitch =
  document.getElementById("authSwitch");

const authMessage =
  document.getElementById("authMessage");

const loginButton =
  document.getElementById("loginButton");

const signupButton =
  document.getElementById("signupButton");


let authMode = "login";


/* =========================
   Open Auth Modal
========================= */

function openAuth(mode) {

  authMode = mode;

  if (mode === "login") {

    authTitle.textContent = "Log in";

    authSubtitle.textContent =
      "Welcome back to ResumeAI";

    authSubmit.textContent =
      "Log in";

    authSwitch.textContent =
      "Don't have an account? Sign up";

  } else {

    authTitle.textContent =
      "Create your account";

    authSubtitle.textContent =
      "Get started with ResumeAI";

    authSubmit.textContent =
      "Sign up";

    authSwitch.textContent =
      "Already have an account? Log in";
  }

  authMessage.textContent = "";

  authForm.reset();

  authModal.classList.add("open");
}


/* =========================
   Login Button
========================= */

loginButton?.addEventListener(
  "click",
  () => {
    openAuth("login");
  }
);


/* =========================
   Signup Button
========================= */

signupButton?.addEventListener(
  "click",
  () => {
    openAuth("signup");
  }
);


/* =========================
   Close Modal
========================= */

authClose?.addEventListener(
  "click",
  () => {
    authModal.classList.remove("open");
  }
);


authModal?.addEventListener(
  "click",
  (event) => {

    if (event.target === authModal) {
      authModal.classList.remove("open");
    }

  }
);


/* =========================
   Switch Login / Signup
========================= */

authSwitch?.addEventListener(
  "click",
  () => {

    openAuth(
      authMode === "login"
        ? "signup"
        : "login"
    );

  }
);


/* =========================
   Submit Authentication
========================= */

authForm?.addEventListener(
  "submit",
  async (event) => {

    event.preventDefault();

    const email =
      document
        .getElementById("authEmail")
        .value
        .trim()
        .toLowerCase();

    const password =
      document
        .getElementById("authPassword")
        .value;


    /* Basic validation */

    if (!email || !password) {

      authMessage.textContent =
        "Please enter your email and password.";

      return;
    }


    authMessage.textContent =
      "Please wait...";

    authSubmit.disabled = true;


    try {

      const endpoint =
        authMode === "login"
          ? "/api/login"
          : "/api/signup";


      const response =
        await fetch(
          endpoint,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({
              email,
              password
            })
          }
        );


      const data =
        await response.json();


      if (!response.ok) {

        authMessage.textContent =
          data.error ||
          "Something went wrong.";

        return;
      }


      /* =========================
         SIGNUP SUCCESS
      ========================== */

      if (authMode === "signup") {

        authMessage.textContent =
          "Account created successfully. Please log in.";

        setTimeout(() => {

          openAuth("login");

          document.getElementById(
            "authEmail"
          ).value = email;

        }, 1000);

        return;
      }


      /* =========================
         LOGIN SUCCESS
      ========================== */

      authMessage.textContent =
        "Login successful!";


      /*
        Save the logged-in email so
        the dashboard can display it.
      */

      localStorage.setItem(
        "resumeai_user_email",
        data.user.email
      );


      /*
        Save the account's paid status
        so the dashboard knows whether
        this account has Pro access.
      */

      localStorage.setItem(
        "resumeai_is_paid",
        String(data.user.isPaid)
      );


      /*
        Give the user a moment to
        see the success message.
      */

      setTimeout(() => {

        window.location.href =
          "/dashboard.html";

      }, 500);

    } catch (error) {

      console.error(
        "Authentication error:",
        error
      );

      authMessage.textContent =
        "Unable to connect to the server.";

    } finally {

      authSubmit.disabled = false;

    }

  }
);