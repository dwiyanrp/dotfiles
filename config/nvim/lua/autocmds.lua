require "nvchad.autocmds"

-- open the file tree in the sidebar on startup
vim.api.nvim_create_autocmd("VimEnter", {
  group = vim.api.nvim_create_augroup("OpenNvimTreeOnStart", { clear = true }),
  callback = function()
    local win = vim.api.nvim_get_current_win()
    vim.cmd "NvimTreeOpen"
    vim.api.nvim_set_current_win(win)
  end,
})
