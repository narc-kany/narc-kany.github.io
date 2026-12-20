// The site's one list of articles is ../blogs-data.js, next to the main page: its Blogs shelf and updates bar read
// it too. It is loaded when the Blogs app opens, not bundled, so a new entry shows up here without a rebuild.
let loading = null;

export function loadBlogs() {
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "../blogs-data.js";
      script.onload = () => resolve([...window.BLOGS_DATA].sort((a, b) => b.date.localeCompare(a.date)));
      script.onerror = () => {
        script.remove();
        loading = null; // the next try asks again
        reject(new Error("blogs-data.js did not load"));
      };
      document.head.append(script);
    });
  }
  return loading;
}
