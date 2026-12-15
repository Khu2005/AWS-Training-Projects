
const API_URL = "https://udklqffwfa.execute-api.ap-south-1.amazonaws.com/book";

function selectMovie(movieName) {
    document.getElementById("movie").value = movieName;

    document.getElementById("booking").scrollIntoView({
        behavior: "smooth"
    });
}

document.getElementById("booking-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const movie = document.getElementById("movie").value;
    const showtime = document.getElementById("showtime").value;
    const tickets = Number(document.getElementById("tickets").value);
    const result = document.getElementById("booking-result");

    result.style.color = "#ffffff";
    result.textContent = "Processing your booking...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                movie: movie,
                showtime: showtime,
                tickets: tickets
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Booking failed.");
        }

        result.style.color = "#7bed9f";
        result.innerHTML = `
            <h3>${data.message}</h3>
            <p>Movie: ${data.movie}</p>
            <p>Show Time: ${data.showtime}</p>
            <p>Tickets: ${data.tickets}</p>
            <p>Total Price: ₹${data.total_price}</p>
            <p>Booking processed by AWS Lambda!</p>
        `;
    } catch (error) {
        result.style.color = "#ff6b81";
        result.textContent =
            "Unable to complete booking: " + error.message;
    }
});
