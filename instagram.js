async function loadInstagramFeed() {
    const feed = document.getElementById("instagram-feed");

    if (!feed) return;

    try {
        const response = await fetch("./instagram.json", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const posts = await response.json();

        // Number of posts to display
        const isMobile = window.matchMedia("(max-width: 600px)").matches;

const postCount = isMobile
    ? Number(feed.dataset.mobileCount || feed.dataset.count) || 6
    : Number(feed.dataset.count) || 6;

        feed.replaceChildren();

        let displayed = 0;

        for (const post of posts) {
            if (displayed >= postCount) break;

            const imageUrl = post.media_type === "VIDEO"
                ? post.thumbnail_url
                : post.media_url;

            if (!imageUrl || !post.permalink) continue;

            const card = document.createElement("a");
            card.className = "instagram-post";
            card.href = post.permalink;
            card.target = "_blank";
            card.rel = "noopener noreferrer";
            card.setAttribute("aria-label", "View Instagram post");

            const image = document.createElement("img");
            image.src = imageUrl;
            image.alt = post.caption
                ? post.caption.slice(0, 150)
                : "Studio Sheen Instagram post";
            image.loading = "lazy";

            const overlay = document.createElement("div");
            overlay.className = "instagram-overlay";
            overlay.textContent = "View on Instagram ↗";

            card.append(image, overlay);
            feed.appendChild(card);

            displayed++;
        }

        if (displayed === 0) {
            feed.textContent = "Visit Instagram to see our latest posts.";
        }

    } catch (error) {
        console.error("Instagram feed error:", error);

        feed.textContent =
            "Unable to load posts. Visit our Instagram for the latest updates.";
    }
}

loadInstagramFeed();

async function loadInstagramProfile() {

    if (!document.getElementById("ig-name")) return;

    try {
        const response = await fetch("./instagram-profile.json", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const profile = await response.json();

        if (profile.profile_picture_url) {
            document.getElementById("ig-pfp").src =
                profile.profile_picture_url;
        }

        document.getElementById("ig-name").textContent =
            profile.name || profile.username;

        document.getElementById("ig-username").textContent =
            "@" + profile.username;

        document.getElementById("ig-bio").textContent =
            profile.biography || "";

        document.getElementById("ig-posts").textContent =
            profile.media_count?.toLocaleString() ?? "—";

        document.getElementById("ig-followers").textContent =
            profile.followers_count?.toLocaleString() ?? "—";

        document.getElementById("ig-following").textContent =
            profile.follows_count?.toLocaleString() ?? "—";

    } catch (error) {
        console.error("Instagram profile error:", error);
    }
}

loadInstagramProfile();

window.matchMedia("(max-width: 600px)")
    .addEventListener("change", loadInstagramFeed);
