
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('finderForm');
    const resultDiv = document.getElementById('result');

    if (!form) {
        console.error('Form not found!');
        return;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        resultDiv.style.display = 'block';
        resultDiv.textContent = 'Analyzing... This may take a few seconds.';
        resultDiv.classList.remove('error');

        const websiteUrl = document.getElementById('websiteUrl').value;
        const region = document.getElementById('region').value;

        try {
            const response = await fetch('/api/competitors', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ websiteUrl, region })
            });

            const data = await response.json();
            resultDiv.textContent = JSON.stringify(data, null, 2);
        } catch (error) {
            console.error('Fetch error:', error);
            resultDiv.textContent = 'Error: ' + error.message;
            resultDiv.classList.add('error');
        }
    });
});
