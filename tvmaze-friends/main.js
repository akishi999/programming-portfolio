(() => {
    const apiURL = "https://jsonplaceholder.typicode.com/posts";

    fetch(apiURL)
        .then(res => res.json())
        .then(data => {
            console.log(data);

            const firstTitle = data[0].title;
            const secondTitle = data[1].title;
            const thirdTitle = data[2].title;

            document.getElementById("art1").innerText = firstTitle;
            document.getElementById("art2").innerText = secondTitle;
            document.getElementById("art3").innerText = thirdTitle;
        });
})();