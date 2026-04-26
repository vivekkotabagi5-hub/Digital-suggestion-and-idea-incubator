let votingInProgress = {};

document.addEventListener("click", function(e) {
    const btn = e.target.closest(".vote-btn");
    if (!btn) return;

    const ideaId = btn.dataset.id;
    const voteType = parseInt(btn.dataset.vote);
    
    // ✅ FIX: Prevent double-clicking while request is in progress
    if (votingInProgress[ideaId]) {
        return;
    }
    
    const ideaCard = btn.closest(".card, .idea-card");
    const upBtn = ideaCard.querySelector(".vote-btn[data-vote='1']");
    const downBtn = ideaCard.querySelector(".vote-btn[data-vote='-1']");
    const upBadge = upBtn.querySelector(".badge");
    const downBadge = downBtn.querySelector(".badge");

    // Mark voting in progress
    votingInProgress[ideaId] = true;
    btn.disabled = true;

    fetch("/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea_id: ideaId, vote_type: voteType })
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "ok") {
            upBadge.textContent = data.upvotes;
            downBadge.textContent = data.downvotes;
            btn.blur();

            // Show quick feedback message
            if (voteType === 1) {
                showToast("Upvoted!");
            } else if (voteType === -1) {
                showToast("Downvoted!");
            }
        }
    })
    .catch(err => {
        console.error("Vote error:", err);
        showToast("Vote failed. Try again.");
    })
    .finally(() => {
        // ✅ FIX: Re-enable voting after request completes
        votingInProgress[ideaId] = false;
        btn.disabled = false;
    });
});

// Simple toast message function
function showToast(msg) {
    let toast = document.createElement("div");
    toast.textContent = msg;
    toast.style.position = "fixed";
    toast.style.bottom = "40px";
    toast.style.right = "20px";
    toast.style.background = "#6acfe1";
    toast.style.color = "#fff";
    toast.style.padding = "10px 22px";
    toast.style.borderRadius = "16px";
    toast.style.fontWeight = "bold";
    toast.style.fontSize = "1rem";
    toast.style.zIndex = "99999";
    toast.style.boxShadow = "0 2px 18px #6acfe188";
    toast.style.opacity = "0";
    toast.style.transition = "opacity .2s";
    document.body.appendChild(toast);
    setTimeout(()=>{ toast.style.opacity="1"; },10);
    setTimeout(()=>{ toast.style.opacity="0"; },1700);
    setTimeout(()=>{ toast.remove(); },2000);
}