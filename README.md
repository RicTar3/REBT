# REBT Tools

#### Video Demo: <>

#### Description

REBT Tools is a small web/mobile application intended for educational purposes that performs calculations included in the Reglamento Electrotécnico de Baja Tensión (Spain), a regulation roughly equivalent to the National Electrical Code (NEC) in the U.S. More specifically, the section titled “Load Forecast” corresponds to Article 220 – Service Load Calculations in the U.S..

I built it as a CS50 final project to combine several topics from the national electrician certification that I'm currently taking into one practical application: Flask routing, user authentication, SQLite, Jinja templates, JavaScript interactivity & calculations, and CSS layout work. 

The idea behind the project is simple: instead of leaving electrical calculations only on paper, the app gives the user a guided interface that helps organize inputs step by step, show intermediate values, reference the corresponding tables from the regulation, and compute results that can be used to verify the manual calculations, displaying final results in a clearer way.

#### Features

The app is currently made of two working modules. The first and main one is the BT10 load forecast calculator or "Previsión de cargas", which is the largest and most complex part of the project at the moment. It groups several common cases from the regulation, such as dwellings, elevators, garages, lighting, commercial premises, and electric vehicle charging, and then builds a final summary from all of them. 

The second is a smaller energy consumption calculator that converts power and time into energy use and estimated cost. Besides these tools, the project also includes user registration and login, a protected home page, and a simple basic settings page. On the home page there are also some cards marked as "Coming Soon" to show the modules I may continue developing later.

From the user point of view, the application works as follows. A visitor first registers an account or logs in with an existing one. Once authenticated, the user reaches the main page and can choose one of the active calculators. If the user opens BT10, the application shows a card-based interface where each section of the regulation is presented separately, with formulas, tables, editable values, and a running summary. This was important to me because BT10 is not just one formula: it is a collection of partial calculations that have to be combined carefully. 

If the user opens the energy consumption calculator, the interface is much simpler: the user enters power, time of use, and optionally electricity price, and the app returns daily, monthly, and yearly values together with a short explanation of the operation. The settings page is intentionally minimal for now and mainly serves as a place to log out.

#### Structure

The backend logic is contained in `app.py`. This file creates the Flask application, defines the SQLite connection helpers, initializes the users table, loads the currently logged-in user before each request, and implements the authentication flow. It also contains the route functions for the main pages: login, register, logout, index, BT10, Consumo, and Ajustes. I kept the backend fairly small because the calculations themselves do not require server-side persistence. Authentication, however, is handled on the server because account creation, password hashing, sessions, and protected routes belong there.

The templates are organized by purpose. `templates/layout_auth.html` is the base layout for login and registration pages. `templates/layout_card.html` is the base layout for the calculator-style pages and shared navigation. `templates/index.html` is the main menu shown after login. `templates/login.html` and `templates/register.html` define the authentication forms. `templates/BT10.html` contains the long multi-section interface for the load forecast calculator. `templates/Consumo.html` contains the energy consumption calculator. `templates/Ajustes.html` contains the settings page. 

The `static` folder contains the frontend behavior and styling. `static/style.css` is used mainly for the home page and authentication pages. `static/stylecard.css` contains the general styles for the calculator pages, including the card layout, tables, shared form elements, formulas, and bottom navigation. `static/styleconsumo.css` contains styles specific to the energy consumption module. `static/BT10.js` contains the client-side logic for the BT10 calculator, including the handlers for editable fields, dynamic rows, recalculation of intermediate values, and the final summary. `static/consumo.js` handles conversions and cost estimation in the energy calculator. `static/back-nav.js` improves the behavior of the back button on pages that use the calculator layout, especially on mobile-style navigation.

As for the remaining project files, `requirements.txt` lists the Python dependencies needed to run the project. `rebt.db` is the SQLite database file where user accounts are stored. `README.md` documents the project itself.

#### Notes

There were a few design choices that I had to think about while building this. One choice was to keep the calculations in JavaScript. I chose JavaScript because the user experience is much better when values update immediately on the page, especially in BT10 where many small inputs affect the total. Another choice was to separate authentication and calculator layouts into different base templates. The auth pages need a simpler centered layout, while the calculators need a card system, a sticky header, and bottom navigation. I also decided to keep some future modules visible but inactive on the home page. I preferred this over hiding them entirely because it makes the project roadmap visible and shows that the current version is part of a larger toolset I want to build over time.

This project is not meant to replace the regulation or professional design software. It is merely an educational tool made to help understand the structure of the calculations and to practice them in a more interactive way. If I continue developing it, I would like to add more REBT modules, improve validation and possibly style the UI further, and possibly store calculation histories per user. Even in its current state, though, it already shows the main ideas I wanted to demonstrate: a Flask application with modular templates, and interactive client-side calculators built for a real practical topic.
