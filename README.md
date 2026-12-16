# ShopSmart

A small e-commerce demo application built with Vite and Amplitude Analytics.

## Run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/ajithkumarbali/ShopSmart.git
   cd ShopSmart
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure Amplitude (optional for running the store):

   ```bash
   cp .env.example .env
   ```

   Set `VITE_AMPLITUDE_API_KEY` in `.env` to your Amplitude project's key. Do not commit `.env`.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed in the terminal, usually <http://localhost:5173/>.

To let another device on the same network open your local development server, run `npm run dev -- --host` and use the Network URL Vite prints. For a permanent public URL, deploy the app with a hosting provider; the GitHub repository URL shares the source code, not a running site.
