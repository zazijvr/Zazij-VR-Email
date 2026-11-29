mod oauth;
mod imap_mail;
mod account_counts;
#[cfg(target_os = "android")]
mod android_mail_check;
#[cfg(desktop)]
mod mail_watch;
#[cfg(desktop)]
mod open_file;
#[cfg(desktop)]
mod mailto;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut builder = tauri::Builder::default()
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_store::Builder::new().build());

    #[cfg(mobile)]
    {
        builder = builder.plugin(tauri_plugin_deep_link::init());
    }

    #[cfg(desktop)]
    {
        builder = builder
            .plugin(tauri_plugin_updater::Builder::new().build())
            .plugin(tauri_plugin_process::init())
            .plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
            use tauri::{Emitter, Manager};
            // Odkaz mailto: z jiné aplikace, když už Zažij VR Email běží → okno otevře nový e-mail
            if let Some(url) = mailto::find(&args) {
                if let Some(state) = app.try_state::<mailto::PendingMailto>() {
                    if let Ok(mut p) = state.0.lock() { *p = Some(url); }
                }
                let _ = app.emit("open-mailto", ());
            }
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        .on_window_event(|window, event| match event {
            tauri::WindowEvent::CloseRequested { api, .. } => {
                let _ = window.hide();
                api.prevent_close();
            }
            _ => {}
        });
    }

    // Příkazy jen pro počítač (IMAP/SMTP účty jsou i v mobilní sadě níže)
    #[cfg(desktop)]
    let builder = builder.invoke_handler(tauri::generate_handler![
        oauth::start_google_login,
        oauth::save_google_account,
        oauth::get_active_refresh_token,
        oauth::get_saved_accounts,
        oauth::get_active_account,
        oauth::switch_google_account,
        oauth::logout_google_account,
        imap_mail::imap_add_account,
        imap_mail::imap_list_accounts,
        imap_mail::imap_remove_account,
        imap_mail::imap_list_folders,
        imap_mail::imap_list_messages,
        imap_mail::imap_get_message,
        imap_mail::imap_get_attachment,
        imap_mail::imap_set_flag,
        imap_mail::imap_move,
        imap_mail::imap_delete,
        imap_mail::imap_append,
        imap_mail::imap_empty_folder,
        imap_mail::smtp_send,
        account_counts::accounts_unread,
        mail_watch::mail_watch_set_google_client,
        open_file::open_attachment_externally,
        open_file::open_external_url,
        mailto::take_pending_mailto
    ]);
    // Odkaz mailto: při spuštění aplikace (výchozí poštovní klient) – okno si ho vyzvedne po načtení
    #[cfg(desktop)]
    let builder = builder.manage(mailto::PendingMailto(std::sync::Mutex::new(mailto::find(&std::env::args().collect::<Vec<_>>()))));
    #[cfg(mobile)]
    let builder = builder.invoke_handler(tauri::generate_handler![
        oauth::start_google_login,
        oauth::save_google_account,
        oauth::get_active_refresh_token,
        oauth::get_saved_accounts,
        oauth::get_active_account,
        oauth::switch_google_account,
        oauth::logout_google_account,
        imap_mail::imap_add_account,
        imap_mail::imap_list_accounts,
        imap_mail::imap_remove_account,
        imap_mail::imap_list_folders,
        imap_mail::imap_list_messages,
        imap_mail::imap_get_message,
        imap_mail::imap_get_attachment,
        imap_mail::imap_set_flag,
        imap_mail::imap_move,
        imap_mail::imap_delete,
        imap_mail::imap_append,
        imap_mail::imap_empty_folder,
        imap_mail::smtp_send,
        account_counts::accounts_unread
    ]);

    builder
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            #[cfg(desktop)]
            {
                use tauri::Manager;
                let show_i = tauri::menu::MenuItem::with_id(app, "show", "Otevřít Zažij VR", true, None::<&str>)?;
                let quit_i = tauri::menu::MenuItem::with_id(app, "quit", "Ukončit", true, None::<&str>)?;
                let menu = tauri::menu::MenuBuilder::new(app).item(&show_i).item(&quit_i).build()?;

                tauri::tray::TrayIconBuilder::with_id("main-tray")
                    .icon(app.default_window_icon().unwrap().clone())
                    .menu(&menu)
                    .on_menu_event(|app, event| match event.id.as_ref() {
                        "quit" => app.exit(0),
                        "show" => {
                            if let Some(w) = app.get_webview_window("main") {
                                let _ = w.show();
                                let _ = w.set_focus();
                            }
                        }
                        _ => {}
                    })
                    .on_tray_icon_event(|tray, event| {
                        if let tauri::tray::TrayIconEvent::Click { button: tauri::tray::MouseButton::Left, button_state: tauri::tray::MouseButtonState::Up, .. } = event {
                            if let Some(w) = tray.app_handle().get_webview_window("main") {
                                let _ = w.show();
                                let _ = w.set_focus();
                            }
                        }
                    })
                    .build(app)?;

                // Hlídání nové pošty ve všech účtech (i se schovaným oknem)
                mail_watch::start(app.handle().clone());
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

