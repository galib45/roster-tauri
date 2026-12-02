use tauri::Manager;

use crate::models::Project;
use std::{fs, path::PathBuf};

struct Filepaths {
    pub data_filepath: PathBuf,
    pub bak_filepath: PathBuf,
    pub tmp_filepath: PathBuf,
}

const DATA_FILENAME: &str = "data.json";
const BAK_FILENAME: &str = "data.json.bak";
const TMP_FILENAME: &str = "data.json.tmp";
fn ensure_filepaths(app: &tauri::AppHandle) -> Result<Filepaths, String> {
    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Couldn't get app_data_dir {e}"))?;
    fs::create_dir_all(&app_data_dir).map_err(|e| format!("Couldn't create app_data_dir {e}"))?;
    let data_filepath = app_data_dir.join(DATA_FILENAME);
    if !data_filepath.exists() {
        let project = Project::default();
        let content = serde_json::to_string_pretty(&project)
            .map_err(|e| format!("Couldn't deserialize {e}"))?;
        fs::write(&data_filepath, content)
            .map_err(|e| format!("Couldn't write to data_file_path {e}"))?;
    }
    let bak_filepath = app_data_dir.join(BAK_FILENAME);
    let tmp_filepath = app_data_dir.join(TMP_FILENAME);

    Ok(Filepaths {
        data_filepath,
        bak_filepath,
        tmp_filepath,
    })
}

#[tauri::command]
#[specta::specta]
pub fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
#[specta::specta]
pub async fn load_project(app: tauri::AppHandle) -> Result<Project, String> {
    println!("LOADING PROJECT ...");
    let filepaths = ensure_filepaths(&app).map_err(|e| format!("Couldn't ensure data_file {e}"))?;
    let content = fs::read_to_string(filepaths.data_filepath)
        .map_err(|e| format!("Failed to read project file: {}", e))?;
    let project = serde_json::from_str(&content)
        .map_err(|e| format!("Failed to parse project file: {}", e))?;
    Ok(project)
}

#[tauri::command]
#[specta::specta]
pub async fn save_project(app: tauri::AppHandle, project: Project) -> Result<(), String> {
    println!("SAVING PROJECT ...");
    let filepaths = ensure_filepaths(&app).map_err(|e| format!("Couldn't ensure data_file {e}"))?;
    let json = serde_json::to_string_pretty(&project)
        .map_err(|e| format!("Couldn't serialize project: {e}"))?;

    fs::write(&filepaths.tmp_filepath, json)
        .map_err(|e| format!("Couldn't save project to tmp_filepath: {e}"))?;
    fs::rename(&filepaths.data_filepath, &filepaths.bak_filepath)
        .map_err(|e| format!("Couldn't rename to bak file: {e}"))?;
    fs::rename(&filepaths.tmp_filepath, &filepaths.data_filepath)
        .map_err(|e| format!("Couldn't rename to data file: {e}"))?;
    Ok(())
}
